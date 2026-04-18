"use server"

import { createAdminClient } from "@/lib/supabase/admin"
import { initiatePayment } from "@/lib/feexpay"
import type { CartItem } from "@/lib/stores/cart-store"

const TICKET_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"

function generateTicketCode(): string {
  let code = ""
  for (let i = 0; i < 8; i++) {
    code += TICKET_CODE_ALPHABET[Math.floor(Math.random() * TICKET_CODE_ALPHABET.length)]
  }
  return code
}

async function insertTicketWithRetry(
  supabase: ReturnType<typeof createAdminClient>,
  ticket: { order_id: string; ticket_type_id: string; event_id: string }
): Promise<void> {
  for (let attempt = 0; attempt < 5; attempt++) {
    const { error } = await supabase.from("tickets").insert({ ...ticket, code: generateTicketCode() })
    if (!error) return
    if (error.code !== "23505") throw new Error(error.message)
  }
  throw new Error("Impossible de générer un code ticket unique après 5 tentatives")
}

export async function generateTicketsForOrder(
  orderId: string,
  items: { ticket_type_id: string; quantity: number; event_id: string }[]
): Promise<void> {
  const supabase = createAdminClient()

  for (const item of items) {
    for (let i = 0; i < item.quantity; i++) {
      await insertTicketWithRetry(supabase, {
        order_id: orderId,
        ticket_type_id: item.ticket_type_id,
        event_id: item.event_id,
      })
    }

    const { data: currentTT } = await supabase
      .from("ticket_types")
      .select("quantity_sold")
      .eq("id", item.ticket_type_id)
      .single()

    if (currentTT) {
      await supabase
        .from("ticket_types")
        .update({ quantity_sold: currentTT.quantity_sold + item.quantity })
        .eq("id", item.ticket_type_id)
    }
  }
}

interface CreateOrderInput {
  items: CartItem[]
  customerName: string
  customerEmail: string
  customerPhone: string
}

type CreateOrderResult = { orderId: string; isFree: boolean } | { error: string }

export async function createOrder(data: CreateOrderInput): Promise<CreateOrderResult> {
  const { items, customerName, customerEmail, customerPhone } = data

  if (!items.length) return { error: "Le panier est vide" }

  const supabase = createAdminClient()
  const ticketTypeIds = [...new Set(items.map((i) => i.ticketTypeId))]

  const { data: ticketTypes, error: ttError } = await supabase
    .from("ticket_types")
    .select("id, event_id, price_xof, quantity_total, quantity_sold")
    .in("id", ticketTypeIds)

  if (ttError) return { error: "Erreur lors de la vérification des tickets" }

  for (const item of items) {
    const tt = ticketTypes.find((t) => t.id === item.ticketTypeId)
    if (!tt) return { error: `Type de ticket introuvable : ${item.ticketTypeName}` }
    if (tt.quantity_total !== null && tt.quantity_sold + item.quantity > tt.quantity_total) {
      return { error: `Stock insuffisant pour "${item.ticketTypeName}"` }
    }
  }

  const eventId = items[0].eventId
  const totalXof = items.reduce((sum, i) => sum + i.priceXof * i.quantity, 0)

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      event_id: eventId,
      customer_name: customerName,
      customer_email: customerEmail,
      customer_phone: customerPhone,
      total_xof: totalXof,
      status: "pending",
    })
    .select("id")
    .single()

  if (orderError || !order) return { error: "Erreur lors de la création de la commande" }

  const { error: itemsError } = await supabase.from("order_items").insert(
    items.map((item) => ({
      order_id: order.id,
      ticket_type_id: item.ticketTypeId,
      quantity: item.quantity,
      unit_price_xof: item.priceXof,
    }))
  )

  if (itemsError) {
    await supabase.from("orders").delete().eq("id", order.id)
    return { error: "Erreur lors de l'enregistrement des articles" }
  }

  if (totalXof === 0) {
    const itemsWithEventId = items.map((item) => {
      const tt = ticketTypes.find((t) => t.id === item.ticketTypeId)
      return { ticket_type_id: item.ticketTypeId, quantity: item.quantity, event_id: tt?.event_id ?? eventId }
    })

    await generateTicketsForOrder(order.id, itemsWithEventId)
    await supabase.from("orders").update({ status: "paid" }).eq("id", order.id)

    return { orderId: order.id, isFree: true }
  }

  return { orderId: order.id, isFree: false }
}

type InitiatePaymentResult = { paymentUrl: string } | { error: string }

export async function initiateFeexpayPayment(orderId: string): Promise<InitiatePaymentResult> {
  const supabase = createAdminClient()

  const { data: order, error } = await supabase
    .from("orders")
    .select("id, status, total_xof, customer_phone, customer_name, event_id")
    .eq("id", orderId)
    .single()

  if (error || !order) return { error: "Commande introuvable" }
  if (order.status !== "pending") return { error: "Cette commande n'est plus en attente de paiement" }

  const { data: event } = await supabase
    .from("events")
    .select("title")
    .eq("id", order.event_id)
    .single()

  try {
    const result = await initiatePayment({
      amount: order.total_xof,
      orderId: order.id,
      customerPhone: order.customer_phone,
      description: event?.title ? `Tickets — ${event.title}` : `Commande ${order.id}`,
    })

    return { paymentUrl: result.paymentUrl }
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erreur inconnue"
    return { error: `Erreur Feexpay : ${message}` }
  }
}
