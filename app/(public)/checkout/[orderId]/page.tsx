import { notFound, redirect } from "next/navigation"
import type { Metadata } from "next"
import { CalendarIcon, MapPinIcon, TicketIcon } from "@heroicons/react/24/outline"
import { createAdminClient } from "@/lib/supabase/admin"
import { formatPrice, formatDate } from "@/lib/utils/format"
import { FeexpayCheckout } from "@/components/public/feexpay-checkout"

interface Props {
  params: Promise<{ orderId: string }>
}

export const metadata: Metadata = {
  title: "Paiement — Eventflow",
}

export default async function CheckoutPage({ params }: Props) {
  const { orderId } = await params
  const supabase = createAdminClient()

  const { data: order } = await supabase
    .from("orders")
    .select("id, status, total_xof, customer_name, customer_email, customer_phone, event_id, created_at")
    .eq("id", orderId)
    .single()

  if (!order) notFound()

  if (order.status === "paid") redirect(`/checkout/success?orderId=${orderId}`)
  if (order.status === "failed" || order.status === "cancelled") {
    redirect(`/checkout/success?orderId=${orderId}`)
  }

  const { data: event } = await supabase
    .from("events")
    .select("title, starts_at, location")
    .eq("id", order.event_id)
    .single()

  const { data: orderItems } = await supabase
    .from("order_items")
    .select("id, quantity, unit_price_xof, ticket_type_id")
    .eq("order_id", orderId)

  const ticketTypeIds = (orderItems ?? []).map((i) => i.ticket_type_id)
  const { data: ticketTypes } = await supabase
    .from("ticket_types")
    .select("id, name")
    .in("id", ticketTypeIds)

  const enrichedItems = (orderItems ?? []).map((item) => ({
    ...item,
    ticketTypeName: ticketTypes?.find((tt) => tt.id === item.ticket_type_id)?.name ?? "Ticket",
  }))

  return (
    <div className="min-h-screen bg-[#FAFAF8]">
      <div className="container mx-auto px-4 py-10 md:px-6 md:py-16">
        <div className="mx-auto max-w-2xl">
          <h1
            className="mb-2 text-2xl font-extrabold text-[#0B0B0F] sm:text-3xl"
            style={{ fontFamily: "var(--font-sora)" }}
          >
            Finaliser votre commande
          </h1>
          <p className="mb-8 text-[#0B0B0F]/60">
            Vérifiez votre commande puis procédez au paiement.
          </p>

          <div className="space-y-5">
            {event && (
              <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
                <h2
                  className="mb-4 text-base font-bold text-[#0B0B0F]"
                  style={{ fontFamily: "var(--font-sora)" }}
                >
                  Événement
                </h2>
                <p className="mb-2 font-semibold text-[#0B0B0F]">{event.title}</p>
                <div className="flex flex-wrap gap-3 text-sm text-[#0B0B0F]/60">
                  <span className="flex items-center gap-1.5">
                    <CalendarIcon className="size-4 shrink-0" aria-hidden="true" />
                    {formatDate(event.starts_at)}
                  </span>
                  {event.location && (
                    <span className="flex items-center gap-1.5">
                      <MapPinIcon className="size-4 shrink-0" aria-hidden="true" />
                      {event.location}
                    </span>
                  )}
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
              <h2
                className="mb-4 text-base font-bold text-[#0B0B0F]"
                style={{ fontFamily: "var(--font-sora)" }}
              >
                Vos tickets
              </h2>
              <div className="space-y-3">
                {enrichedItems.map((item) => (
                  <div key={item.id} className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2.5">
                      <TicketIcon className="size-4 shrink-0 text-[#F97316]" aria-hidden="true" />
                      <span className="text-sm text-[#0B0B0F]">
                        {item.ticketTypeName}{" "}
                        <span className="text-[#0B0B0F]/50">× {item.quantity}</span>
                      </span>
                    </div>
                    <span className="text-sm font-semibold text-[#0B0B0F]">
                      {item.unit_price_xof === 0 ? "Gratuit" : formatPrice(item.unit_price_xof * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="my-4 border-t border-orange-100" />

              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#0B0B0F]">Total</span>
                <span className="text-xl font-extrabold text-[#F97316]">
                  {order.total_xof === 0 ? "Gratuit" : formatPrice(order.total_xof)}
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
              <h2
                className="mb-4 text-base font-bold text-[#0B0B0F]"
                style={{ fontFamily: "var(--font-sora)" }}
              >
                Vos informations
              </h2>
              <dl className="space-y-1.5 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-[#0B0B0F]/60">Nom</dt>
                  <dd className="font-medium text-[#0B0B0F]">{order.customer_name}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#0B0B0F]/60">Email</dt>
                  <dd className="font-medium text-[#0B0B0F]">{order.customer_email}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#0B0B0F]/60">Téléphone</dt>
                  <dd className="font-medium text-[#0B0B0F]">{order.customer_phone}</dd>
                </div>
              </dl>
            </div>

            <FeexpayCheckout orderId={orderId} totalXof={order.total_xof} />
          </div>
        </div>
      </div>
    </div>
  )
}
