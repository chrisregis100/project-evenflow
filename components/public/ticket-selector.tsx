"use client"

import { useState } from "react"
import { MinusIcon, PlusIcon, ShoppingCartIcon, TicketIcon } from "@heroicons/react/24/outline"
import { toast } from "sonner"
import { useCartStore } from "@/lib/stores/cart-store"
import { formatPrice } from "@/lib/utils/format"
import type { Event, TicketType } from "@/types/database"

interface TicketSelectorProps {
  event: Event
  ticketTypes: TicketType[]
}

export function TicketSelector({ event, ticketTypes }: TicketSelectorProps) {
  const [quantities, setQuantities] = useState<Record<string, number>>(
    Object.fromEntries(ticketTypes.map((t) => [t.id, 0]))
  )
  const addItem = useCartStore((s) => s.addItem)

  const getRemaining = (ticket: TicketType): number | null => {
    if (ticket.quantity_total === null) return null
    return ticket.quantity_total - ticket.quantity_sold
  }

  const isSoldOut = (ticket: TicketType): boolean => {
    const remaining = getRemaining(ticket)
    return remaining !== null && remaining <= 0
  }

  const handleDecrement = (ticketId: string) => {
    setQuantities((prev) => ({ ...prev, [ticketId]: Math.max(0, (prev[ticketId] ?? 0) - 1) }))
  }

  const handleIncrement = (ticket: TicketType) => {
    const remaining = getRemaining(ticket)
    const current = quantities[ticket.id] ?? 0
    if (remaining !== null && current >= remaining) return
    setQuantities((prev) => ({ ...prev, [ticket.id]: current + 1 }))
  }

  const totalSelected = Object.values(quantities).reduce((sum, q) => sum + q, 0)

  const handleAddToCart = () => {
    let added = 0
    for (const ticket of ticketTypes) {
      const qty = quantities[ticket.id] ?? 0
      if (qty <= 0) continue
      addItem({
        eventId: event.id,
        eventTitle: event.title,
        eventSlug: event.slug,
        eventDate: event.starts_at,
        ticketTypeId: ticket.id,
        ticketTypeName: ticket.name,
        priceXof: ticket.price_xof,
        quantity: qty,
      })
      added += qty
    }
    if (added > 0) {
      toast.success(`${added} ticket${added > 1 ? "s" : ""} ajouté${added > 1 ? "s" : ""} au panier`, {
        description: event.title,
      })
      setQuantities(Object.fromEntries(ticketTypes.map((t) => [t.id, 0])))
    }
  }

  if (ticketTypes.length === 0) {
    return (
      <div className="rounded-2xl border border-orange-100 bg-orange-50/50 p-8 text-center">
        <TicketIcon className="mx-auto mb-3 size-10 text-orange-300" />
        <p className="font-medium text-[#0B0B0F]/60">Aucun ticket disponible pour cet événement.</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {ticketTypes.map((ticket) => {
        const remaining = getRemaining(ticket)
        const soldOut = isSoldOut(ticket)
        const qty = quantities[ticket.id] ?? 0

        return (
          <div
            key={ticket.id}
            className={[
              "rounded-2xl border p-4 transition-all",
              soldOut
                ? "border-gray-200 bg-gray-50 opacity-60"
                : "border-orange-100 bg-white hover:border-orange-200 hover:shadow-sm",
            ].join(" ")}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <TicketIcon className="size-4 shrink-0 text-[#F97316]" aria-hidden="true" />
                  <h3 className="font-semibold text-[#0B0B0F]">{ticket.name}</h3>
                  {soldOut && (
                    <span className="rounded-full bg-gray-200 px-2 py-0.5 text-xs font-medium text-gray-600">
                      Complet
                    </span>
                  )}
                </div>
                {ticket.description && (
                  <p className="mt-1 text-sm text-[#0B0B0F]/60">{ticket.description}</p>
                )}
                <div className="mt-2 flex items-center gap-3">
                  <span className="text-lg font-bold text-[#F97316]">
                    {ticket.price_xof === 0 ? "Gratuit" : formatPrice(ticket.price_xof)}
                  </span>
                  {remaining !== null ? (
                    <span className="text-xs text-[#0B0B0F]/50">
                      {remaining > 0 ? `${remaining} places restantes` : "Épuisé"}
                    </span>
                  ) : (
                    <span className="text-xs text-[#0B0B0F]/50">Places illimitées</span>
                  )}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleDecrement(ticket.id)}
                  disabled={soldOut || qty === 0}
                  className="flex size-8 items-center justify-center rounded-full border border-orange-200 text-[#F97316] transition-all hover:bg-orange-50 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label={`Réduire la quantité pour ${ticket.name}`}
                >
                  <MinusIcon className="size-4" />
                </button>
                <span
                  className="w-8 text-center text-base font-semibold tabular-nums text-[#0B0B0F]"
                  aria-live="polite"
                  aria-label={`${qty} ticket${qty !== 1 ? "s" : ""} sélectionné${qty !== 1 ? "s" : ""}`}
                >
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => handleIncrement(ticket)}
                  disabled={soldOut || (remaining !== null && qty >= remaining)}
                  className="flex size-8 items-center justify-center rounded-full border border-orange-200 text-[#F97316] transition-all hover:bg-orange-50 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label={`Augmenter la quantité pour ${ticket.name}`}
                >
                  <PlusIcon className="size-4" />
                </button>
              </div>
            </div>
          </div>
        )
      })}

      <button
        type="button"
        onClick={handleAddToCart}
        disabled={totalSelected === 0}
        className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#F97316] px-6 py-3.5 text-base font-semibold text-white shadow-lg shadow-orange-200 transition-all hover:bg-[#C2410C] hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:hover:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] focus-visible:ring-offset-2"
        aria-label="Ajouter les tickets sélectionnés au panier"
      >
        <ShoppingCartIcon className="size-5" aria-hidden="true" />
        {totalSelected === 0
          ? "Sélectionnez vos tickets"
          : `Ajouter ${totalSelected} ticket${totalSelected > 1 ? "s" : ""} au panier`}
      </button>
    </div>
  )
}
