import type { Metadata } from "next"
import { createAdminClient } from "@/lib/supabase/admin"
import { OrderConfirmation } from "@/components/public/order-confirmation"

interface Props {
  searchParams: Promise<{ orderId?: string }>
}

export const metadata: Metadata = {
  title: "Confirmation — Eventflow",
}

export default async function CheckoutSuccessPage({ searchParams }: Props) {
  const { orderId } = await searchParams

  if (!orderId) {
    return (
      <div className="min-h-screen bg-[#FAFAF8]">
        <div className="container mx-auto px-4 py-16 md:px-6">
          <OrderConfirmation
            orderId=""
            initialOrder={null}
            initialItems={[]}
            initialTickets={[]}
          />
        </div>
      </div>
    )
  }

  const supabase = createAdminClient()

  const { data: order } = await supabase
    .from("orders")
    .select("id, status, total_xof, customer_name, customer_email, event_id")
    .eq("id", orderId)
    .single()

  const { data: event } = order
    ? await supabase.from("events").select("title").eq("id", order.event_id).single()
    : { data: null }

  const { data: orderItems } = order
    ? await supabase
        .from("order_items")
        .select("id, quantity, unit_price_xof, ticket_type_id")
        .eq("order_id", orderId)
    : { data: null }

  const ticketTypeIds = (orderItems ?? []).map((i) => i.ticket_type_id)
  const { data: ticketTypes } =
    ticketTypeIds.length > 0
      ? await supabase.from("ticket_types").select("id, name").in("id", ticketTypeIds)
      : { data: [] }

  const enrichedItems = (orderItems ?? []).map((item) => ({
    ...item,
    ticketTypeName: ticketTypes?.find((tt) => tt.id === item.ticket_type_id)?.name ?? "Ticket",
  }))

  const { data: tickets } =
    order?.status === "paid"
      ? await supabase.from("tickets").select("id, code, ticket_type_id").eq("order_id", orderId)
      : { data: [] }

  const orderData = order
    ? {
        id: order.id,
        status: order.status,
        total_xof: order.total_xof,
        customer_name: order.customer_name,
        customer_email: order.customer_email,
        event_title: event?.title ?? null,
      }
    : null

  return (
    <div className="min-h-screen bg-[#FAFAF8]">
      <div className="container mx-auto px-4 py-10 md:px-6 md:py-16">
        <OrderConfirmation
          orderId={orderId}
          initialOrder={orderData}
          initialItems={enrichedItems}
          initialTickets={tickets ?? []}
        />
      </div>
    </div>
  )
}
