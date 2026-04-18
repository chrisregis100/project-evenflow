import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { NextResponse, type NextRequest } from "next/server"
import { z } from "zod"
import type { ScanResult } from "@/types/database"

const checkinSchema = z.object({
  code: z.string().min(1).max(8),
  eventId: z.string().uuid().optional(),
})

export async function GET(request: NextRequest) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })

  const eventId = request.nextUrl.searchParams.get("eventId")
  if (!eventId) return NextResponse.json({ error: "eventId requis" }, { status: 400 })

  const { data: event } = await supabase
    .from("events")
    .select("id")
    .eq("id", eventId)
    .eq("organizer_id", user.id)
    .single()

  if (!event) return NextResponse.json({ error: "Accès refusé" }, { status: 403 })

  const { data: tickets } = await supabase
    .from("tickets")
    .select("status")
    .eq("event_id", eventId)

  const total = tickets?.length ?? 0
  const checkedIn = tickets?.filter((t) => t.status === "used").length ?? 0

  return NextResponse.json({ total, checkedIn })
}

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })

  const body = await request.json()
  const parsed = checkinSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ error: "Code invalide" }, { status: 400 })
  }

  const { code, eventId } = parsed.data
  const normalizedCode = code.trim().toUpperCase()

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
    return NextResponse.json({ result: "invalid" }, { status: 404 })
  }

  if (eventId && ticket.event_id !== eventId) {
    await supabase.from("scan_logs").insert({
      ticket_id: ticket.id,
      scanned_by: user.id,
      result: "invalid" as ScanResult,
      scanned_at: new Date().toISOString(),
    })
    return NextResponse.json({ result: "invalid" }, { status: 404 })
  }

  const { data: event } = await supabase
    .from("events")
    .select("id, title, organizer_id")
    .eq("id", ticket.event_id)
    .single()

  if (!event || event.organizer_id !== user.id) {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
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
    return NextResponse.json({
      result: "already_used",
      ticket: { ...ticket, ticket_type: ticketType ?? null },
      event: { id: event.id, title: event.title },
      checkedInAt: ticket.checked_in_at,
    })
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
    return NextResponse.json({
      result: "already_used",
      ticket: { ...ticket, ticket_type: ticketType ?? null },
      event: { id: event.id, title: event.title },
      checkedInAt: ticket.checked_in_at,
    })
  }

  await admin.from("scan_logs").insert({
    ticket_id: ticket.id,
    scanned_by: user.id,
    result: "ok" as ScanResult,
    scanned_at: checkedInAt,
  })

  return NextResponse.json({
    result: "ok",
    ticket: { ...ticket, ticket_type: ticketType ?? null },
    event: { id: event.id, title: event.title },
    checkedInAt,
  })
}
