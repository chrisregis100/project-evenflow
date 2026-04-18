"use client"

import { useState } from "react"
import { DevicePhoneMobileIcon, ExclamationCircleIcon, LockClosedIcon } from "@heroicons/react/24/outline"
import { initiateFeexpayPayment } from "@/lib/actions/orders"
import { formatPrice } from "@/lib/utils/format"

interface FeexpayCheckoutProps {
  orderId: string
  totalXof: number
}

export function FeexpayCheckout({ orderId, totalXof }: FeexpayCheckoutProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handlePay = async () => {
    setIsLoading(true)
    setError(null)

    const result = await initiateFeexpayPayment(orderId)

    if ("error" in result) {
      setError(result.error)
      setIsLoading(false)
      return
    }

    window.location.href = result.paymentUrl
  }

  return (
    <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
      <h2
        className="mb-1 text-base font-bold text-[#0B0B0F]"
        style={{ fontFamily: "var(--font-sora)" }}
      >
        Paiement Mobile Money
      </h2>
      <p className="mb-5 text-sm text-[#0B0B0F]/60">
        MTN Mobile Money · Moov Money · et autres
      </p>

      {error && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <ExclamationCircleIcon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <button
        type="button"
        onClick={handlePay}
        disabled={isLoading}
        className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-[#F97316] px-6 py-3.5 text-base font-semibold text-white shadow-lg shadow-orange-200 transition-all hover:bg-[#C2410C] disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] focus-visible:ring-offset-2"
        aria-label={`Payer ${totalXof === 0 ? "gratuitement" : formatPrice(totalXof)} par Mobile Money`}
      >
        {isLoading ? (
          <>
            <span
              className="inline-block size-4 animate-spin rounded-full border-2 border-white border-t-transparent"
              aria-hidden="true"
            />
            Redirection vers Feexpay…
          </>
        ) : (
          <>
            <DevicePhoneMobileIcon className="size-5" aria-hidden="true" />
            {totalXof === 0 ? "Confirmer la réservation gratuite" : `Payer ${formatPrice(totalXof)}`}
          </>
        )}
      </button>

      <div className="mt-3 flex items-center justify-center gap-1.5 text-xs text-[#0B0B0F]/40">
        <LockClosedIcon className="size-3" aria-hidden="true" />
        Paiement sécurisé via Feexpay
      </div>
    </div>
  )
}
