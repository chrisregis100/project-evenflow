"use client"

import { useState, useEffect, useRef, useCallback, useTransition, useId } from "react"
import {
  CameraIcon,
  QrCodeIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  XCircleIcon,
  MagnifyingGlassIcon,
} from "@heroicons/react/24/outline"
import { checkInTicket, getCheckinStats } from "@/lib/actions/checkin"
import type { CheckInResult } from "@/lib/actions/checkin"
import { formatDateTime } from "@/lib/utils/format"
import type { ScannerEvent } from "@/app/(organizer)/dashboard/scanner/page"

interface ScannerInterfaceProps {
  events: ScannerEvent[]
}

interface ScanHistoryItem {
  id: string
  code: string
  result: "ok" | "already_used" | "invalid"
  timestamp: Date
  eventTitle?: string
}

function parseTicketCode(input: string): string {
  const trimmed = input.trim()
  const urlMatch = trimmed.match(/\/verify\/([A-Z0-9]{8})\/?$/i)
  if (urlMatch) return urlMatch[1].toUpperCase()
  return trimmed.toUpperCase().slice(0, 8)
}

function playBeep(result: "ok" | "already_used" | "invalid") {
  try {
    const ctx = new AudioContext()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)

    if (result === "ok") {
      osc.frequency.setValueAtTime(880, ctx.currentTime)
      osc.frequency.setValueAtTime(1100, ctx.currentTime + 0.12)
      gain.gain.setValueAtTime(0.25, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35)
      osc.start(ctx.currentTime)
      osc.stop(ctx.currentTime + 0.35)
    } else if (result === "already_used") {
      osc.frequency.setValueAtTime(440, ctx.currentTime)
      gain.gain.setValueAtTime(0.2, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4)
      osc.start(ctx.currentTime)
      osc.stop(ctx.currentTime + 0.4)
    } else {
      osc.frequency.setValueAtTime(220, ctx.currentTime)
      gain.gain.setValueAtTime(0.2, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5)
      osc.start(ctx.currentTime)
      osc.stop(ctx.currentTime + 0.5)
    }
  } catch {
    // Web Audio not available — silent fallback
  }
}

export function ScannerInterface({ events }: ScannerInterfaceProps) {
  const [selectedEventId, setSelectedEventId] = useState<string>("")
  const [manualCode, setManualCode] = useState("")
  const [isCameraActive, setIsCameraActive] = useState(false)
  const [cameraError, setCameraError] = useState<string | null>(null)
  const [scanResult, setScanResult] = useState<CheckInResult | null>(null)
  const [showResult, setShowResult] = useState(false)
  const [scanHistory, setScanHistory] = useState<ScanHistoryItem[]>([])
  const [stats, setStats] = useState<{ total: number; checkedIn: number } | null>(null)
  const [isPending, startTransition] = useTransition()

  const html5QrcodeRef = useRef<{ stop: () => Promise<void>; clear: () => void } | null>(null)
  const rawId = useId()
  const scannerId = `qr-${rawId.replace(/:/g, "")}`
  const isProcessingRef = useRef(false)
  const dismissTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const selectedEventIdRef = useRef(selectedEventId)

  useEffect(() => {
    selectedEventIdRef.current = selectedEventId
  }, [selectedEventId])

  useEffect(() => {
    if (!selectedEventId) {
      startTransition(() => setStats(null))
      return
    }
    getCheckinStats(selectedEventId).then(setStats)
  }, [selectedEventId])

  const stopCamera = useCallback(async () => {
    if (!html5QrcodeRef.current) return
    try {
      await html5QrcodeRef.current.stop()
      html5QrcodeRef.current.clear()
    } catch {
      // Already stopped
    }
    html5QrcodeRef.current = null
    setIsCameraActive(false)
  }, [])

  useEffect(() => {
    return () => {
      if (html5QrcodeRef.current) {
        html5QrcodeRef.current.stop().catch(() => null).finally(() => {
          html5QrcodeRef.current?.clear()
        })
      }
      if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current)
    }
  }, [])

  const handleScanSuccess = useCallback(
    (rawText: string) => {
      if (isProcessingRef.current) return
      isProcessingRef.current = true

      const code = parseTicketCode(rawText)
      const eventId = selectedEventIdRef.current || undefined

      startTransition(async () => {
        const res = await checkInTicket(code, eventId)

        setScanResult(res)
        setShowResult(true)
        setScanHistory((prev) => [
          {
            id: `${Date.now()}-${Math.random()}`,
            code,
            result: res.result,
            timestamp: new Date(),
            eventTitle: res.event?.title,
          },
          ...prev.slice(0, 9),
        ])

        if (eventId) {
          getCheckinStats(eventId).then(setStats)
        }

        playBeep(res.result)

        if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current)
        dismissTimerRef.current = setTimeout(() => {
          setShowResult(false)
          isProcessingRef.current = false
        }, 3000)
      })
    },
    []
  )

  const handleStartCamera = useCallback(async () => {
    setCameraError(null)

    const { Html5Qrcode } = await import("html5-qrcode")

    const scanner = new Html5Qrcode(scannerId, { verbose: false })
    html5QrcodeRef.current = scanner

    try {
      await scanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 240, height: 240 } },
        handleScanSuccess,
        undefined
      )
      setIsCameraActive(true)
    } catch (err) {
      html5QrcodeRef.current = null
      const msg = err instanceof Error ? err.message : String(err)
      if (/permission|NotAllowed|denied/i.test(msg)) {
        setCameraError(
          "Accès à la caméra refusé. Veuillez autoriser l'accès dans les paramètres du navigateur."
        )
      } else {
        setCameraError("Impossible d'accéder à la caméra. Vérifiez qu'elle est connectée.")
      }
    }
  }, [handleScanSuccess, scannerId])

  const handleToggleCamera = async () => {
    if (isCameraActive) {
      await stopCamera()
    } else {
      await handleStartCamera()
    }
  }

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = manualCode.trim()
    if (!trimmed || isProcessingRef.current) return
    setManualCode("")
    handleScanSuccess(trimmed)
  }

  const handleDismissResult = () => {
    if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current)
    setShowResult(false)
    isProcessingRef.current = false
  }

  return (
    <div className="space-y-4">
      {stats !== null && selectedEventId && (
        <div className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3">
          <QrCodeIcon className="size-5 shrink-0 text-[#F97316]" />
          <span className="text-sm font-medium text-foreground">
            Scannés :{" "}
            <span className="font-bold text-[#F97316]">{stats.checkedIn}</span>
            {" / "}
            <span className="font-bold">{stats.total}</span>
          </span>
          {stats.total > 0 && (
            <div className="ml-auto h-2 w-28 shrink-0 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-[#F97316] transition-all duration-500"
                style={{
                  width: `${Math.min(100, (stats.checkedIn / stats.total) * 100)}%`,
                }}
              />
            </div>
          )}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
        <div className="space-y-4">
          <div className="rounded-xl border border-border bg-card p-4">
            <label
              htmlFor="event-select"
              className="mb-2 block text-sm font-medium text-foreground"
            >
              Événement
            </label>
            <select
              id="event-select"
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value)}
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#F97316]"
            >
              <option value="">Tous les événements</option>
              {events.map((event) => (
                <option key={event.id} value={event.id}>
                  {event.title}
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-hidden rounded-xl border border-border bg-[#0d0d0d]">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <div className="flex items-center gap-2">
                <CameraIcon className="size-4 text-white/60" />
                <span className="text-sm font-medium text-white">Scanner caméra</span>
              </div>
              <button
                type="button"
                onClick={handleToggleCamera}
                disabled={isPending}
                aria-label={isCameraActive ? "Arrêter la caméra" : "Démarrer la caméra"}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50 ${
                  isCameraActive
                    ? "bg-red-500/20 text-red-400 hover:bg-red-500/30"
                    : "bg-[#F97316]/20 text-[#F97316] hover:bg-[#F97316]/30"
                }`}
              >
                <CameraIcon className="size-3.5" />
                {isCameraActive ? "Arrêter" : "Démarrer"}
              </button>
            </div>

            <div className="relative min-h-72 w-full bg-[#0d0d0d]">
              <div id={scannerId} className="w-full" />

              {!isCameraActive && !cameraError && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-white/30">
                  <CameraIcon className="size-14" />
                  <p className="text-sm">Cliquez sur Démarrer pour activer la caméra</p>
                </div>
              )}

              {cameraError && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center">
                  <XCircleIcon className="size-10 text-red-400" />
                  <p className="text-sm text-red-300">{cameraError}</p>
                </div>
              )}

              {isPending && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/60">
                  <div className="size-9 animate-spin rounded-full border-2 border-[#F97316] border-t-transparent" />
                </div>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-4">
            <p className="mb-3 text-sm font-medium text-foreground">Saisie manuelle</p>
            <form onSubmit={handleManualSubmit} className="flex gap-2">
              <input
                type="text"
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value.toUpperCase())}
                placeholder="Entrez le code du ticket (ex: ABCD1234)"
                maxLength={8}
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                disabled={isPending}
                className="min-w-0 flex-1 rounded-lg border border-input bg-background px-3 py-2 font-mono text-sm uppercase tracking-widest placeholder:normal-case placeholder:tracking-normal focus:outline-none focus:ring-2 focus:ring-[#F97316] disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={isPending || !manualCode.trim()}
                className="flex shrink-0 items-center gap-1.5 rounded-lg bg-[#F97316] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#ea6c10] disabled:opacity-50"
              >
                <MagnifyingGlassIcon className="size-4" />
                Vérifier
              </button>
            </form>
          </div>
        </div>

        <div className="flex flex-col rounded-xl border border-border bg-card">
          <div className="border-b border-border px-4 py-3">
            <h2 className="text-sm font-semibold text-foreground">Historique des scans</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Session actuelle · {scanHistory.length} scan{scanHistory.length !== 1 ? "s" : ""}
            </p>
          </div>

          {scanHistory.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 py-16 text-muted-foreground">
              <QrCodeIcon className="size-10 opacity-25" />
              <p className="text-sm">Aucun scan pour l&apos;instant</p>
            </div>
          ) : (
            <ul className="divide-y divide-border overflow-y-auto">
              {scanHistory.map((item) => (
                <li key={item.id} className="flex items-center gap-3 px-4 py-3">
                  {item.result === "ok" && (
                    <CheckCircleIcon className="size-5 shrink-0 text-green-500" />
                  )}
                  {item.result === "already_used" && (
                    <ExclamationTriangleIcon className="size-5 shrink-0 text-amber-500" />
                  )}
                  {item.result === "invalid" && (
                    <XCircleIcon className="size-5 shrink-0 text-red-500" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-sm font-semibold tracking-widest text-foreground">
                      {item.code}
                    </p>
                    {item.eventTitle && (
                      <p className="truncate text-xs text-muted-foreground">{item.eventTitle}</p>
                    )}
                  </div>
                  <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                    {item.timestamp.toLocaleTimeString("fr-FR", {
                      hour: "2-digit",
                      minute: "2-digit",
                      second: "2-digit",
                    })}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {showResult && scanResult && (
        <button
          type="button"
          onClick={handleDismissResult}
          aria-label="Fermer le résultat"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm"
        >
          <div
            role="status"
            aria-live="assertive"
            onClick={(e) => e.stopPropagation()}
            className={`mx-4 w-full max-w-sm rounded-2xl border-2 p-8 text-center shadow-2xl ${
              scanResult.result === "ok"
                ? "border-green-500 bg-green-950"
                : scanResult.result === "already_used"
                  ? "border-amber-500 bg-amber-950"
                  : "border-red-500 bg-red-950"
            }`}
          >
            {scanResult.result === "ok" && (
              <>
                <CheckCircleIcon className="mx-auto size-20 text-green-400" />
                <h2 className="mt-4 text-2xl font-bold text-green-300">Ticket validé !</h2>
                {scanResult.event && (
                  <p className="mt-2 font-medium text-green-300/80">{scanResult.event.title}</p>
                )}
                {scanResult.ticket?.ticket_type && (
                  <p className="mt-1 text-sm text-green-300/60">
                    {scanResult.ticket.ticket_type.name}
                  </p>
                )}
                <p className="mt-3 font-mono text-xl font-bold tracking-widest text-green-400">
                  {scanResult.ticket?.code}
                </p>
              </>
            )}

            {scanResult.result === "already_used" && (
              <>
                <ExclamationTriangleIcon className="mx-auto size-20 text-amber-400" />
                <h2 className="mt-4 text-2xl font-bold text-amber-300">Ticket déjà utilisé</h2>
                {scanResult.checkedInAt && (
                  <p className="mt-2 text-sm text-amber-300/70">
                    Validé le {formatDateTime(scanResult.checkedInAt)}
                  </p>
                )}
              </>
            )}

            {scanResult.result === "invalid" && (
              <>
                <XCircleIcon className="mx-auto size-20 text-red-400" />
                <h2 className="mt-4 text-2xl font-bold text-red-300">Ticket invalide</h2>
                <p className="mt-2 text-sm text-red-300/60">
                  Ce code ne correspond à aucun ticket valide
                </p>
              </>
            )}

            <p className="mt-6 text-xs text-white/25">Touchez pour fermer · fermeture auto dans 3s</p>
          </div>
        </button>
      )}
    </div>
  )
}
