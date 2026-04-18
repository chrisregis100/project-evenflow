import { NextResponse, type NextRequest } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { generateTicketPdf, type TicketWithDetails } from "@/lib/pdf/ticket-pdf"
import QRCode from "qrcode"

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ orderId: string }> }
) {
  const { orderId } = await params

  if (!orderId) {
    return NextResponse.json({ error: "Missing orderId" }, { status: 400 })
  }

  const supabase = createAdminClient()

  const { data: order } = await supabase
    .from("orders")
    .select("id, status, event_id, customer_name")
    .eq("id", orderId)
    .single()

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 })
  }

  if (order.status !== "paid") {
    return NextResponse.json({ error: "Order not paid" }, { status: 403 })
  }

  const { data: event } = await supabase
    .from("events")
    .select("title, location, starts_at")
    .eq("id", order.event_id)
    .single()

  const { data: tickets } = await supabase
    .from("tickets")
    .select("id, code, ticket_type_id")
    .eq("order_id", orderId)

  if (!tickets?.length) {
    return NextResponse.json({ error: "No tickets found" }, { status: 404 })
  }

  const ticketTypeIds = [...new Set(tickets.map((t) => t.ticket_type_id))]
  const { data: ticketTypes } = await supabase
    .from("ticket_types")
    .select("id, name, price_xof")
    .in("id", ticketTypeIds)

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? ""

  const ticketsWithDetails: TicketWithDetails[] = await Promise.all(
    tickets.map(async (ticket) => {
      const tt = ticketTypes?.find((t) => t.id === ticket.ticket_type_id)
      const verifyUrl = `${appUrl}/verify/${ticket.code}`
      const qrDataUrl = await QRCode.toDataURL(verifyUrl)
      return {
        code: ticket.code,
        ticketTypeName: tt?.name ?? "Ticket",
        priceXof: tt?.price_xof ?? 0,
        eventTitle: event?.title ?? "Événement",
        eventDate: event?.starts_at ?? new Date().toISOString(),
        eventLocation: event?.location ?? null,
        verifyUrl,
        qrDataUrl,
      }
    })
  )

  const pdfBuffer = await generateTicketPdf(ticketsWithDetails)

  const safeTitle = (event?.title ?? "tickets").toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "")
  const filename = `tickets-${safeTitle}.pdf`

  return new NextResponse(new Uint8Array(pdfBuffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  })
}
