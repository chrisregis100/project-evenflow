import { NextResponse, type NextRequest } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { verifyWebhookSignature } from "@/lib/feexpay"
import { generateTicketPdf, type TicketWithDetails } from "@/lib/pdf/ticket-pdf"
import { sendTicketEmail } from "@/lib/email/send-tickets"
import QRCode from "qrcode"

const TICKET_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"

function generateTicketCode(): string {
  let code = ""
  for (let i = 0; i < 8; i++) {
    code += TICKET_CODE_ALPHABET[Math.floor(Math.random() * TICKET_CODE_ALPHABET.length)]
  }
  return code
}

type SupabaseAdminClient = ReturnType<typeof createAdminClient>

async function insertTicketWithRetry(
  supabase: SupabaseAdminClient,
  ticket: { order_id: string; ticket_type_id: string; event_id: string }
): Promise<void> {
  for (let attempt = 0; attempt < 5; attempt++) {
    const { error } = await supabase.from("tickets").insert({ ...ticket, code: generateTicketCode() })
    if (!error) return
    if (error.code !== "23505") throw new Error(error.message)
  }
  throw new Error("Impossible de générer un code ticket unique")
}

interface FeexpayWebhookPayload {
  status: string
  reference?: string
  custom_id?: string
  amount?: number
}

async function sendTicketsAfterPayment(supabase: SupabaseAdminClient, orderId: string): Promise<void> {
  const { data: order } = await supabase
    .from("orders")
    .select("customer_name, customer_email, event_id")
    .eq("id", orderId)
    .single()

  if (!order) return

  const { data: event } = await supabase
    .from("events")
    .select("title, location, starts_at")
    .eq("id", order.event_id)
    .single()

  const { data: generatedTickets } = await supabase
    .from("tickets")
    .select("id, code, ticket_type_id")
    .eq("order_id", orderId)

  if (!generatedTickets?.length || !event) return

  const ticketTypeIds = [...new Set(generatedTickets.map((t) => t.ticket_type_id))]
  const { data: ticketTypes } = await supabase
    .from("ticket_types")
    .select("id, name, price_xof")
    .in("id", ticketTypeIds)

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? ""

  const ticketsWithDetails: TicketWithDetails[] = await Promise.all(
    generatedTickets.map(async (ticket) => {
      const tt = ticketTypes?.find((t) => t.id === ticket.ticket_type_id)
      const verifyUrl = `${appUrl}/verify/${ticket.code}`
      const qrDataUrl = await QRCode.toDataURL(verifyUrl)
      return {
        code: ticket.code,
        ticketTypeName: tt?.name ?? "Ticket",
        priceXof: tt?.price_xof ?? 0,
        eventTitle: event.title,
        eventDate: event.starts_at,
        eventLocation: event.location ?? null,
        verifyUrl,
        qrDataUrl,
      }
    })
  )

  const pdfBuffer = await generateTicketPdf(ticketsWithDetails)

  const result = await sendTicketEmail({
    customerEmail: order.customer_email,
    customerName: order.customer_name,
    eventTitle: event.title,
    tickets: ticketsWithDetails.map((t) => ({
      code: t.code,
      ticketTypeName: t.ticketTypeName,
    })),
    pdfBuffer,
    verifyUrl: `${appUrl}/verify`,
  })

  if (!result.success) {
    console.error("Failed to send ticket email:", result.error)
  }
}

export async function POST(request: NextRequest) {
  const body = await request.text()
  const signature = request.headers.get("x-feexpay-signature") ?? ""
  const secret = process.env.FEEXPAY_WEBHOOK_SECRET ?? ""

  if (!secret) {
    console.error("FEEXPAY_WEBHOOK_SECRET is not set")
    return NextResponse.json({ error: "Server misconfiguration" }, { status: 500 })
  }

  if (!verifyWebhookSignature(body, signature, secret)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 })
  }

  let payload: FeexpayWebhookPayload
  try {
    payload = JSON.parse(body) as FeexpayWebhookPayload
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
  }

  const orderId = payload.custom_id
  if (!orderId) return NextResponse.json({ error: "Missing custom_id" }, { status: 400 })

  const supabase = createAdminClient()

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select("id, status, event_id")
    .eq("id", orderId)
    .single()

  if (orderError || !order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 })
  }

  if (order.status === "paid") {
    return NextResponse.json({ received: true })
  }

  const isSuccess = payload.status === "SUCCESSFUL" || payload.status === "success"
  const isFailed = payload.status === "FAILED" || payload.status === "failed"

  if (isSuccess) {
    const { error: updateError } = await supabase
      .from("orders")
      .update({ status: "paid", feexpay_reference: payload.reference ?? null })
      .eq("id", orderId)

    if (updateError) {
      console.error("Failed to update order status:", updateError)
      return NextResponse.json({ error: "DB update failed" }, { status: 500 })
    }

    const { data: orderItems } = await supabase
      .from("order_items")
      .select("ticket_type_id, quantity")
      .eq("order_id", orderId)

    if (orderItems?.length) {
      const ticketTypeIds = orderItems.map((i) => i.ticket_type_id)
      const { data: ticketTypes } = await supabase
        .from("ticket_types")
        .select("id, event_id, quantity_sold")
        .in("id", ticketTypeIds)

      for (const item of orderItems) {
        const tt = ticketTypes?.find((t) => t.id === item.ticket_type_id)
        const eventId = tt?.event_id ?? order.event_id

        for (let i = 0; i < item.quantity; i++) {
          await insertTicketWithRetry(supabase, {
            order_id: orderId,
            ticket_type_id: item.ticket_type_id,
            event_id: eventId,
          })
        }

        if (tt) {
          await supabase
            .from("ticket_types")
            .update({ quantity_sold: tt.quantity_sold + item.quantity })
            .eq("id", item.ticket_type_id)
        }
      }
    }

    sendTicketsAfterPayment(supabase, orderId).catch((err) => {
      console.error("Error in sendTicketsAfterPayment:", err)
    })
  } else if (isFailed) {
    await supabase.from("orders").update({ status: "failed" }).eq("id", orderId)
  }

  return NextResponse.json({ received: true })
}
