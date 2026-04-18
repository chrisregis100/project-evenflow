"use server"

import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import type { ScanResult, Ticket, TicketType, Event } from "@/types/database"

export interface CheckInResult {
  result: ScanResult
  ticket?: Ticket & {
    ticket_type: Pick<TicketType, "id" | "name" | "price_xof"> | null
  }
  event?: Pick<Event, "id" | "title">
  checkedInAt?: string | null
}

export async function checkInTicket(
  code: string,
  eventId?: string
): Promise<CheckInResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { result: "invalid" }

  const normalizedCode = code.trim().toUpperCase()
  if (normalizedCode.length !== 8) return { result: "invalid" }

  const { data: ticket, error: ticketError } = await supabase
    .from("tickets")
    .select("*")
    .eq("code", normalizedCode)
    .maybeSingle()

  if (ticketError || !ticket) {
    await supabase.from("scan_logs").insert({
      ticket_id: "00000000-0000-0000-0000-000000000000",
      scanned_by: user.id,
      result: "invalid" as ScanResult,
      scanned_at: new Date().toISOString(),
    })
    return { result: "invalid" }
  }

  if (eventId && ticket.event_id !== eventId) {
    await supabase.from("scan_logs").insert({
      ticket_id: ticket.id,
      scanned_by: user.id,
      result: "invalid" as ScanResult,
      scanned_at: new Date().toISOString(),
    })
    return { result: "invalid" }
  }

  const { data: event } = await supabase
    .from("events")
    .select("id, title, organizer_id")
    .eq("id", ticket.event_id)
    .single()

  if (!event || event.organizer_id !== user.id) {
    return { result: "invalid" }
  }

  const { data: ticketType } = await supabase
    .from("ticket_types")
    .select("id, name, price_xof")
    .eq("id", ticket.ticket_type_id)
    .maybeSingle()

  if (ticket.status === "used") {
    await supabase.from("scan_logs").insert({
      ticket_id: ticket.id,
      scanned_by: user.id,
      result: "already_used" as ScanResult,
      scanned_at: new Date().toISOString(),
    })
    return {
      result: "already_used",
      ticket: { ...ticket, ticket_type: ticketType ?? null },
      event: { id: event.id, title: event.title },
      checkedInAt: ticket.checked_in_at,
    }
  }

  const admin = createAdminClient()
  const checkedInAt = new Date().toISOString()

  const { error: updateError } = await admin
    .from("tickets")
    .update({
      status: "used",
      checked_in_at: checkedInAt,
      checked_in_by: user.id,
    })
    .eq("id", ticket.id)
    .eq("status", "valid")

  if (updateError) {
    return {
      result: "already_used",
      ticket: { ...ticket, ticket_type: ticketType ?? null },
      event: { id: event.id, title: event.title },
      checkedInAt: ticket.checked_in_at,
    }
  }

  await admin.from("scan_logs").insert({
    ticket_id: ticket.id,
    scanned_by: user.id,
    result: "ok" as ScanResult,
    scanned_at: checkedInAt,
  })

  return {
    result: "ok",
    ticket: { ...ticket, ticket_type: ticketType ?? null },
    event: { id: event.id, title: event.title },
    checkedInAt,
  }
}

export async function getCheckinStats(
  eventId: string
): Promise<{ total: number; checkedIn: number }> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { total: 0, checkedIn: 0 }

  const { data: event } = await supabase
    .from("events")
    .select("id")
    .eq("id", eventId)
    .eq("organizer_id", user.id)
    .single()

  if (!event) return { total: 0, checkedIn: 0 }

  const { data: tickets } = await supabase
    .from("tickets")
    .select("status")
    .eq("event_id", eventId)

  const total = tickets?.length ?? 0
  const checkedIn = tickets?.filter((t) => t.status === "used").length ?? 0

  return { total, checkedIn }
}
