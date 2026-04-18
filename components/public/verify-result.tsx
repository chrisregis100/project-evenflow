"use client"

import {
  CheckCircleIcon,
  ExclamationTriangleIcon,
  XCircleIcon,
  CalendarIcon,
  TicketIcon,
  ClockIcon,
} from "@heroicons/react/24/solid"

interface VerificationResult {
  status: "valid" | "used" | "invalid" | "not_found"
  eventTitle?: string
  eventDate?: string
  ticketType?: string
  checkedInAt?: string
}

interface VerifyResultProps {
  result: VerificationResult
  code: string
}

function formatDate(dateString: string): string {
  return new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(dateString))
}

function formatDateTime(dateString: string): string {
  return new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
    .format(new Date(dateString))
    .replace(":", "h")
}

export function VerifyResult({ result, code }: VerifyResultProps) {
  const isValid = result.status === "valid"
  const isUsed = result.status === "used"
  const isInvalid = result.status === "invalid" || result.status === "not_found"

  const statusConfig = {
    valid: {
      icon: CheckCircleIcon,
      title: "Ticket valide",
      color: "text-green-600",
      bgColor: "bg-green-50",
      borderColor: "border-green-200",
      iconBgColor: "bg-green-100",
      shadowColor: "shadow-green-100",
    },
    used: {
      icon: ExclamationTriangleIcon,
      title: "Ticket déjà utilisé",
      color: "text-amber-600",
      bgColor: "bg-amber-50",
      borderColor: "border-amber-200",
      iconBgColor: "bg-amber-100",
      shadowColor: "shadow-amber-100",
    },
    invalid: {
      icon: XCircleIcon,
      title: "Ticket invalide",
      color: "text-red-600",
      bgColor: "bg-red-50",
      borderColor: "border-red-200",
      iconBgColor: "bg-red-100",
      shadowColor: "shadow-red-100",
    },
    not_found: {
      icon: XCircleIcon,
      title: "Ticket invalide",
      color: "text-red-600",
      bgColor: "bg-red-50",
      borderColor: "border-red-200",
      iconBgColor: "bg-red-100",
      shadowColor: "shadow-red-100",
    },
  }

  const config = statusConfig[result.status]
  const StatusIcon = config.icon

  return (
    <div
      className={`animate-in fade-in slide-in-from-bottom-4 duration-500 ease-out ${config.shadowColor} shadow-2xl rounded-3xl border-2 ${config.borderColor} ${config.bgColor} overflow-hidden`}
    >
      <div className="p-8 md:p-12">
        <div className="flex flex-col items-center text-center">
          <div
            className={`${config.iconBgColor} ${config.color} rounded-full p-6 mb-6 animate-in zoom-in duration-500 delay-150`}
          >
            <StatusIcon className="h-16 w-16 md:h-20 md:w-20" />
          </div>

          <h2
            className={`font-(--font-sora) text-2xl md:text-3xl ${config.color} mb-2`}
          >
            {config.title}
          </h2>

          <div className="mt-2 mb-8">
            <span className="inline-block bg-white/60 backdrop-blur-sm border border-black/5 rounded-full px-6 py-2 font-mono text-lg md:text-xl font-semibold tracking-wider text-[#0B0B0F]">
              {code}
            </span>
          </div>

          {isValid && result.eventTitle && (
            <div className="w-full bg-white/70 backdrop-blur-sm rounded-2xl p-6 md:p-8 border border-black/5 animate-in fade-in slide-in-from-bottom-2 duration-500 delay-300">
              <h3 className="font-(--font-sora) text-xl md:text-2xl text-[#0B0B0F] mb-4">
                {result.eventTitle}
              </h3>

              <div className="space-y-3">
                {result.eventDate && (
                  <div className="flex items-center justify-center gap-3 text-[#C2410C]">
                    <CalendarIcon className="h-5 w-5" />
                    <span className="font-medium">
                      {formatDate(result.eventDate)}
                    </span>
                  </div>
                )}

                {result.ticketType && (
                  <div className="flex items-center justify-center gap-3 text-[#F97316]">
                    <TicketIcon className="h-5 w-5" />
                    <span className="font-medium">{result.ticketType}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {isUsed && (
            <div className="w-full bg-white/70 backdrop-blur-sm rounded-2xl p-6 md:p-8 border border-black/5 animate-in fade-in slide-in-from-bottom-2 duration-500 delay-300">
              {result.eventTitle && (
                <h3 className="font-(--font-sora) text-xl md:text-2xl text-[#0B0B0F] mb-4">
                  {result.eventTitle}
                </h3>
              )}

              {result.checkedInAt && (
                <div className="flex items-center justify-center gap-3 text-amber-700">
                  <ClockIcon className="h-5 w-5" />
                  <span className="font-medium">
                    Scanné le {formatDateTime(result.checkedInAt)}
                  </span>
                </div>
              )}

              <p className="mt-4 text-amber-700/80 text-sm">
                Ce ticket a déjà été utilisé pour l&apos;entrée.
              </p>
            </div>
          )}

          {isInvalid && (
            <div className="w-full bg-white/70 backdrop-blur-sm rounded-2xl p-6 md:p-8 border border-black/5 animate-in fade-in slide-in-from-bottom-2 duration-500 delay-300">
              <p className="text-[#C2410C] font-medium">
                Ce code ne correspond à aucun ticket valide.
              </p>
              <p className="mt-2 text-sm text-[#0B0B0F]/60">
                Veuillez vérifier le code et réessayer.
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white/50 border-t border-black/5 p-6">
        <p className="text-center text-sm text-[#0B0B0F]/50">
          Vérification effectuée via BililiTicket
        </p>
      </div>
    </div>
  )
}
