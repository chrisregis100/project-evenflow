import { createClient } from "@/lib/supabase/server"
import type { Event, TicketType } from "@/types/database"

export interface PublicEvent extends Event {
  min_price: number | null
  ticket_count: number
}

export interface EventWithTickets extends Event {
  ticket_types: TicketType[]
}

export async function getPublicEvents(
  search?: string,
  category?: string
): Promise<PublicEvent[]> {
  const supabase = await createClient()

  let query = supabase
    .from("events")
    .select(
      `
      *,
      ticket_types (
        price_xof,
        quantity_total,
        quantity_sold
      )
    `
    )
    .eq("is_public", true)
    .eq("status", "published")
    .gte("starts_at", new Date().toISOString())
    .order("starts_at", { ascending: true })

  if (search) {
    query = query.ilike("title", `%${search}%`)
  }

  if (category && category !== "all") {
    query = query.eq("category", category)
  }

  const { data, error } = await query

  if (error) {
    console.error("Error fetching public events:", error)
    return []
  }

  type RawTicketType = { price_xof: number; quantity_total: number | null; quantity_sold: number }
  type RawEvent = (typeof data)[number]

  return (data ?? []).map((event: RawEvent) => {
    const rawTickets = (event as unknown as { ticket_types: RawTicketType[] | null }).ticket_types
    const ticketTypes = rawTickets ?? []
    const prices = ticketTypes.map((t) => t.price_xof)
    const minPrice = prices.length > 0 ? Math.min(...prices) : null
    const ticketCount = ticketTypes.reduce(
      (sum, t) => sum + (t.quantity_total ?? 0),
      0
    )

    const { ticket_types: _, ...eventFields } = event as typeof event & { ticket_types: unknown }

    return {
      ...eventFields,
      min_price: minPrice,
      ticket_count: ticketCount,
    } as PublicEvent
  })
}

export async function getEventBySlug(slug: string): Promise<EventWithTickets | null> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("events")
    .select(
      `
      *,
      ticket_types (
        id,
        event_id,
        name,
        description,
        price_xof,
        quantity_total,
        quantity_sold,
        position
      )
    `
    )
    .eq("slug", slug)
    .eq("is_public", true)
    .eq("status", "published")
    .single()

  if (error || !data) return null

  const rawTickets = (data as unknown as { ticket_types: TicketType[] | null }).ticket_types
  const ticketTypes = (rawTickets ?? []).sort((a, b) => a.position - b.position)

  const { ticket_types: _, ...eventFields } = data as typeof data & { ticket_types: unknown }

  return {
    ...eventFields,
    ticket_types: ticketTypes,
  } as EventWithTickets
}
