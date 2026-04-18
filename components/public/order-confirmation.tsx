"use client"

import { useEffect, useState, useCallback } from "react"
import Link from "next/link"
import {
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  TicketIcon,
  ArrowRightIcon,
  EnvelopeIcon,
} from "@heroicons/react/24/outline"
import { formatPrice } from "@/lib/utils/format"

interface TicketData {
  id: string
  code: string
  ticket_type_id: string
}

interface OrderItemData {
  id: string
  quantity: number
  unit_price_xof: number
  ticket_type_id: string
  ticketTypeName: string
}

interface OrderData {
  id: string
  status: string
  total_xof: number
  customer_name: string
  customer_email: string
  event_title: string | null
}

interface OrderConfirmationProps {
  orderId: string
  initialOrder: OrderData | null
  initialItems: OrderItemData[]
  initialTickets: TicketData[]
}

export function OrderConfirmation({
  orderId,
  initialOrder,
  initialItems,
  initialTickets,
}: OrderConfirmationProps) {
  const [order, setOrder] = useState<OrderData | null>(initialOrder)
  const [tickets, setTickets] = useState<TicketData[]>(initialTickets)
  const [isPolling, setIsPolling] = useState(initialOrder?.status === "pending")
  const [pollCount, setPollCount] = useState(0)
  const maxPolls = 30

  const pollOrderStatus = useCallback(async () => {
    try {
      const res = await fetch(`/api/orders/${orderId}/status`)
      if (!res.ok) return

      const data = (await res.json()) as { status: string; tickets?: TicketData[] }

      if (data.status === "paid") {
        setOrder((prev) => (prev ? { ...prev, status: "paid" } : prev))
        if (data.tickets) setTickets(data.tickets)
        setIsPolling(false)
      } else if (data.status === "failed" || data.status === "cancelled") {
        setOrder((prev) => (prev ? { ...prev, status: data.status } : prev))
        setIsPolling(false)
      }
    } catch {
      // swallow network errors during polling
    }
  }, [orderId])

  useEffect(() => {
    if (!isPolling) return

    const interval = setInterval(() => {
      setPollCount((prev) => {
        if (prev >= maxPolls) {
          setIsPolling(false)
          return prev
        }
        return prev + 1
      })
      pollOrderStatus()
    }, 2000)

    return () => clearInterval(interval)
  }, [isPolling, pollOrderStatus])

  if (!order) {
    return (
      <div className="text-center py-16">
        <p className="text-[#0B0B0F]/60">Commande introuvable.</p>
        <Link href="/" className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#F97316] hover:underline">
          Retour à l&apos;accueil
        </Link>
      </div>
    )
  }

  if (order.status === "pending") {
    const timedOut = pollCount >= maxPolls
    return (
      <div className="mx-auto max-w-lg text-center py-16">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-orange-50">
          <ClockIcon className="size-10 text-orange-400" aria-hidden="true" />
        </div>
        <h1
          className="mb-3 text-2xl font-extrabold text-[#0B0B0F]"
          style={{ fontFamily: "var(--font-sora)" }}
        >
          {timedOut ? "Vérification en cours…" : "En attente de confirmation"}
        </h1>
        <p className="text-[#0B0B0F]/60">
          {timedOut
            ? "Le paiement prend plus de temps que prévu. Vos tickets vous seront envoyés par email dès confirmation."
            : "Votre paiement est en cours de traitement. Ne fermez pas cette page."}
        </p>
        {!timedOut && (
          <div className="mt-6 flex justify-center gap-1.5" aria-label="Vérification en cours">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="inline-block size-2 rounded-full bg-[#F97316] animate-bounce"
                style={{ animationDelay: `${i * 0.15}s` }}
                aria-hidden="true"
              />
            ))}
          </div>
        )}
        {timedOut && (
          <Link
            href="/#events"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#F97316] px-6 py-3 font-semibold text-white shadow-lg shadow-orange-200 transition-all hover:bg-[#C2410C]"
          >
            Explorer les événements
            <ArrowRightIcon className="size-4" aria-hidden="true" />
          </Link>
        )}
      </div>
    )
  }

  if (order.status === "failed" || order.status === "cancelled") {
    return (
      <div className="mx-auto max-w-lg text-center py-16">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-red-50">
          <XCircleIcon className="size-10 text-red-400" aria-hidden="true" />
        </div>
        <h1
          className="mb-3 text-2xl font-extrabold text-[#0B0B0F]"
          style={{ fontFamily: "var(--font-sora)" }}
        >
          Paiement non abouti
        </h1>
        <p className="mb-8 text-[#0B0B0F]/60">
          Votre paiement n&apos;a pas pu être traité. Aucun montant n&apos;a été débité.
        </p>
        <Link
          href="/#events"
          className="inline-flex items-center gap-2 rounded-xl bg-[#F97316] px-6 py-3 font-semibold text-white shadow-lg shadow-orange-200 transition-all hover:bg-[#C2410C]"
        >
          Réessayer
          <ArrowRightIcon className="size-4" aria-hidden="true" />
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-lg">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-green-50">
          <CheckCircleIcon className="size-10 text-green-500" aria-hidden="true" />
        </div>
        <h1
          className="mb-2 text-2xl font-extrabold text-[#0B0B0F]"
          style={{ fontFamily: "var(--font-sora)" }}
        >
          Paiement confirmé !
        </h1>
        <p className="text-[#0B0B0F]/60">
          Merci {order.customer_name}. Votre commande a bien été enregistrée.
        </p>
      </div>

      {order.event_title && (
        <div className="mb-5 rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-[#0B0B0F]/40 mb-1">Événement</p>
          <p className="font-semibold text-[#0B0B0F]">{order.event_title}</p>
        </div>
      )}

      {initialItems.length > 0 && (
        <div className="mb-5 rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-sm font-bold text-[#0B0B0F]">Récapitulatif</h2>
          <div className="space-y-2.5">
            {initialItems.map((item) => (
              <div key={item.id} className="flex justify-between text-sm">
                <span className="text-[#0B0B0F]/70">
                  {item.ticketTypeName} <span className="text-[#0B0B0F]/40">× {item.quantity}</span>
                </span>
                <span className="font-medium text-[#0B0B0F]">
                  {item.unit_price_xof === 0 ? "Gratuit" : formatPrice(item.unit_price_xof * item.quantity)}
                </span>
              </div>
            ))}
          </div>
          <div className="my-3 border-t border-orange-100" />
          <div className="flex justify-between">
            <span className="font-semibold text-[#0B0B0F]">Total payé</span>
            <span className="font-extrabold text-[#F97316]">
              {order.total_xof === 0 ? "Gratuit" : formatPrice(order.total_xof)}
            </span>
          </div>
        </div>
      )}

      {tickets.length > 0 && (
        <div className="mb-5 rounded-2xl border border-green-100 bg-green-50/50 p-5 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-bold text-[#0B0B0F]">
            <TicketIcon className="size-4 text-green-600" aria-hidden="true" />
            Vos codes tickets
          </h2>
          <div className="space-y-2">
            {tickets.map((ticket) => (
              <div
                key={ticket.id}
                className="flex items-center justify-between rounded-xl border border-green-200 bg-white px-4 py-2.5"
              >
                <span className="font-mono text-lg font-bold tracking-widest text-[#0B0B0F]">
                  {ticket.code}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-orange-100 bg-orange-50/60 px-4 py-3.5 text-sm text-[#0B0B0F]/70">
        <EnvelopeIcon className="mt-0.5 size-4 shrink-0 text-[#F97316]" aria-hidden="true" />
        Vos tickets ont été envoyés par email à{" "}
        <strong className="text-[#0B0B0F]">{order.customer_email}</strong>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Link
          href="/#events"
          className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-orange-200 bg-white px-5 py-3 font-semibold text-[#0B0B0F] transition-colors hover:bg-orange-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] focus-visible:ring-offset-2"
        >
          Retour aux événements
        </Link>
        <a
          href={`/api/tickets/${orderId}/pdf`}
          download
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#F97316] px-5 py-3 font-semibold text-white shadow-lg shadow-orange-200 transition-all hover:bg-[#C2410C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] focus-visible:ring-offset-2"
          aria-label="Télécharger mes tickets en PDF"
        >
          Télécharger mes tickets (PDF)
        </a>
      </div>
    </div>
  )
}
