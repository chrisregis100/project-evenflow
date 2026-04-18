"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ShoppingCartIcon,
  TrashIcon,
  MinusIcon,
  PlusIcon,
  TicketIcon,
  ArrowRightIcon,
  CalendarIcon,
} from "@heroicons/react/24/outline"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { useCartStore } from "@/lib/stores/cart-store"
import { createOrder } from "@/lib/actions/orders"
import { formatPrice, formatDate } from "@/lib/utils/format"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const customerSchema = z.object({
  full_name: z.string().min(2, "Le nom complet est requis (minimum 2 caractères)"),
  email: z.string().email("Adresse email invalide"),
  phone: z
    .string()
    .min(8, "Numéro de téléphone invalide")
    .regex(/^[+\d][\d\s\-().]{7,}$/, "Format de téléphone invalide"),
})

type CustomerFormData = z.infer<typeof customerSchema>

export default function PanierPage() {
  const router = useRouter()
  const { items, removeItem, updateQuantity, clearCart, getTotal, getItemCount } = useCartStore()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<CustomerFormData>({
    resolver: zodResolver(customerSchema),
    mode: "onChange",
  })

  const total = getTotal()
  const itemCount = getItemCount()

  const groupedItems = items.reduce<Record<string, typeof items>>((groups, item) => {
    const key = item.eventId
    if (!groups[key]) groups[key] = []
    groups[key].push(item)
    return groups
  }, {})

  const handleCheckout = async (data: CustomerFormData) => {
    if (items.length === 0) return
    setIsSubmitting(true)
    try {
      const result = await createOrder({
        items,
        customerName: data.full_name,
        customerEmail: data.email,
        customerPhone: data.phone,
      })

      if ("error" in result) {
        toast.error(result.error)
        return
      }

      clearCart()
      if (result.isFree) {
        router.push(`/checkout/success?orderId=${result.orderId}`)
      } else {
        router.push(`/checkout/${result.orderId}`)
      }
    } catch {
      toast.error("Une erreur est survenue. Veuillez réessayer.")
    } finally {
      setIsSubmitting(false)
    }
  }

  if (itemCount === 0) {
    return (
      <div className="min-h-screen bg-[#FAFAF8]">
        <div className="container mx-auto px-4 py-16 md:px-6">
          <div className="mx-auto max-w-md text-center">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-orange-50">
              <ShoppingCartIcon className="size-10 text-orange-300" aria-hidden="true" />
            </div>
            <h1
              className="mb-3 text-2xl font-extrabold text-[#0B0B0F]"
              style={{ fontFamily: "var(--font-sora)" }}
            >
              Votre panier est vide
            </h1>
            <p className="mb-8 text-[#0B0B0F]/60">
              Découvrez nos événements et réservez vos tickets pour des expériences inoubliables.
            </p>
            <Link
              href="/#events"
              className="inline-flex items-center gap-2 rounded-xl bg-[#F97316] px-6 py-3 font-semibold text-white shadow-lg shadow-orange-200 transition-all hover:bg-[#C2410C] hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] focus-visible:ring-offset-2"
            >
              Explorer les événements
              <ArrowRightIcon className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#FAFAF8]">
      <div className="container mx-auto px-4 py-8 md:px-6 md:py-12">
        <div className="mb-8">
          <h1
            className="text-2xl font-extrabold text-[#0B0B0F] sm:text-3xl"
            style={{ fontFamily: "var(--font-sora)" }}
          >
            Votre panier
          </h1>
          <p className="mt-1 text-[#0B0B0F]/60">
            {itemCount} ticket{itemCount > 1 ? "s" : ""} sélectionné{itemCount > 1 ? "s" : ""}
          </p>
        </div>

        <form onSubmit={handleSubmit(handleCheckout)}>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
            <div className="space-y-6 lg:col-span-3">
              {Object.entries(groupedItems).map(([, eventItems]) => {
                const firstItem = eventItems[0]
                return (
                  <div
                    key={firstItem.eventId}
                    className="overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-sm"
                  >
                    <div className="flex items-center gap-3 border-b border-orange-100 bg-orange-50/50 px-5 py-4">
                      <TicketIcon className="size-5 shrink-0 text-[#F97316]" aria-hidden="true" />
                      <div className="min-w-0 flex-1">
                        <Link
                          href={`/events/${firstItem.eventSlug}`}
                          className="font-semibold text-[#0B0B0F] hover:text-[#F97316] transition-colors"
                        >
                          {firstItem.eventTitle}
                        </Link>
                        <div className="mt-0.5 flex items-center gap-1.5 text-xs text-[#0B0B0F]/50">
                          <CalendarIcon className="size-3" aria-hidden="true" />
                          {formatDate(firstItem.eventDate)}
                        </div>
                      </div>
                    </div>

                    <div className="divide-y divide-orange-50">
                      {eventItems.map((item) => (
                        <div key={item.ticketTypeId} className="px-5 py-4">
                          <div className="flex items-center justify-between gap-4">
                            <div className="min-w-0 flex-1">
                              <p className="font-medium text-[#0B0B0F]">{item.ticketTypeName}</p>
                              <p className="text-sm text-[#0B0B0F]/60">
                                {item.priceXof === 0 ? "Gratuit" : formatPrice(item.priceXof)} / ticket
                              </p>
                            </div>

                            <div className="flex items-center gap-3">
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => updateQuantity(item.ticketTypeId, item.quantity - 1)}
                                  className="flex size-7 items-center justify-center rounded-full border border-orange-200 text-[#F97316] transition-all hover:bg-orange-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]"
                                  aria-label={`Réduire la quantité de ${item.ticketTypeName}`}
                                >
                                  <MinusIcon className="size-3.5" />
                                </button>
                                <span
                                  className="w-7 text-center text-sm font-semibold tabular-nums text-[#0B0B0F]"
                                  aria-live="polite"
                                >
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => updateQuantity(item.ticketTypeId, item.quantity + 1)}
                                  className="flex size-7 items-center justify-center rounded-full border border-orange-200 text-[#F97316] transition-all hover:bg-orange-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]"
                                  aria-label={`Augmenter la quantité de ${item.ticketTypeName}`}
                                >
                                  <PlusIcon className="size-3.5" />
                                </button>
                              </div>

                              <span className="w-24 text-right font-semibold text-[#0B0B0F]">
                                {item.priceXof === 0
                                  ? "Gratuit"
                                  : formatPrice(item.priceXof * item.quantity)}
                              </span>

                              <button
                                type="button"
                                onClick={() => removeItem(item.ticketTypeId)}
                                className="flex size-7 items-center justify-center rounded-full text-[#0B0B0F]/40 transition-colors hover:bg-red-50 hover:text-red-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                                aria-label={`Supprimer ${item.ticketTypeName} du panier`}
                              >
                                <TrashIcon className="size-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              })}

              <button
                type="button"
                onClick={() => {
                  clearCart()
                  toast.info("Panier vidé")
                }}
                className="text-sm text-[#0B0B0F]/50 underline-offset-4 hover:text-red-500 hover:underline transition-colors"
              >
                Vider le panier
              </button>
            </div>

            <div className="space-y-6 lg:col-span-2">
              <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
                <h2
                  className="mb-5 text-lg font-bold text-[#0B0B0F]"
                  style={{ fontFamily: "var(--font-sora)" }}
                >
                  Vos informations
                </h2>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="full_name" className="text-sm font-medium text-[#0B0B0F]">
                      Nom complet <span className="text-[#F97316]">*</span>
                    </Label>
                    <Input
                      id="full_name"
                      type="text"
                      placeholder="Jean Dupont"
                      autoComplete="name"
                      {...register("full_name")}
                      className={errors.full_name ? "border-red-400 focus-visible:ring-red-400" : ""}
                      aria-invalid={!!errors.full_name}
                      aria-describedby={errors.full_name ? "full_name-error" : undefined}
                    />
                    {errors.full_name && (
                      <p id="full_name-error" className="text-xs text-red-500" role="alert">
                        {errors.full_name.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="email" className="text-sm font-medium text-[#0B0B0F]">
                      Email <span className="text-[#F97316]">*</span>
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="jean@exemple.com"
                      autoComplete="email"
                      {...register("email")}
                      className={errors.email ? "border-red-400 focus-visible:ring-red-400" : ""}
                      aria-invalid={!!errors.email}
                      aria-describedby={errors.email ? "email-error" : undefined}
                    />
                    {errors.email && (
                      <p id="email-error" className="text-xs text-red-500" role="alert">
                        {errors.email.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="phone" className="text-sm font-medium text-[#0B0B0F]">
                      Téléphone <span className="text-[#F97316]">*</span>
                    </Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="+229 97 000 000"
                      autoComplete="tel"
                      {...register("phone")}
                      className={errors.phone ? "border-red-400 focus-visible:ring-red-400" : ""}
                      aria-invalid={!!errors.phone}
                      aria-describedby={errors.phone ? "phone-error" : undefined}
                    />
                    {errors.phone && (
                      <p id="phone-error" className="text-xs text-red-500" role="alert">
                        {errors.phone.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
                <h2
                  className="mb-4 text-lg font-bold text-[#0B0B0F]"
                  style={{ fontFamily: "var(--font-sora)" }}
                >
                  Récapitulatif
                </h2>

                <div className="space-y-2.5">
                  {items.map((item) => (
                    <div key={item.ticketTypeId} className="flex justify-between text-sm">
                      <span className="text-[#0B0B0F]/70">
                        {item.ticketTypeName}{" "}
                        <span className="text-[#0B0B0F]/40">× {item.quantity}</span>
                      </span>
                      <span className="font-medium text-[#0B0B0F]">
                        {item.priceXof === 0 ? "Gratuit" : formatPrice(item.priceXof * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="my-4 border-t border-orange-100" />

                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#0B0B0F]">Total</span>
                  <span className="text-xl font-extrabold text-[#F97316]">
                    {total === 0 ? "Gratuit" : formatPrice(total)}
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={!isValid || isSubmitting || itemCount === 0}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#F97316] px-6 py-3.5 text-base font-semibold text-white shadow-lg shadow-orange-200 transition-all hover:bg-[#C2410C] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] focus-visible:ring-offset-2"
                  aria-label="Procéder au paiement"
                >
                  {isSubmitting ? (
                    <>
                      <span className="inline-block size-4 animate-spin rounded-full border-2 border-white border-t-transparent" aria-hidden="true" />
                      Traitement en cours…
                    </>
                  ) : (
                    <>
                      Procéder au paiement
                      <ArrowRightIcon className="size-4" aria-hidden="true" />
                    </>
                  )}
                </button>
                <p className="mt-3 text-center text-xs text-[#0B0B0F]/40">
                  Paiement sécurisé via Feexpay
                </p>
              </div>
            </div>
          </div>
        </form>

        <div className="mt-6 block lg:hidden">
          <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-orange-100 bg-white px-4 py-4 shadow-lg">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[#0B0B0F]/60">{itemCount} ticket{itemCount > 1 ? "s" : ""}</p>
                <p className="text-lg font-extrabold text-[#F97316]">
                  {total === 0 ? "Gratuit" : formatPrice(total)}
                </p>
              </div>
              <button
                type="button"
                form="checkout-form"
                disabled={isSubmitting || itemCount === 0}
                onClick={handleSubmit(handleCheckout)}
                className="flex items-center gap-2 rounded-xl bg-[#F97316] px-5 py-3 font-semibold text-white shadow-lg shadow-orange-200 transition-all hover:bg-[#C2410C] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] focus-visible:ring-offset-2"
              >
                Payer
                <ArrowRightIcon className="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
