import { createClient } from "@/lib/supabase/server"
import type { Event, Order, TicketType } from "@/types/database"

export interface OrganizerStats {
  totalEvents: number
  totalTicketsSold: number
  totalRevenue: number
  upcomingEvents: number
}

export interface EventWithStats extends Event {
  ticket_types: TicketType[]
  tickets_sold: number
  revenue: number
}

export interface OrderWithEvent extends Order {
  event_title: string
  items_count: number
}

export async function getOrganizerStats(
  organizerId: string
): Promise<OrganizerStats> {
  const supabase = await createClient()

  const { data: events } = await supabase
    .from("events")
    .select("id")
    .eq("organizer_id", organizerId)

  const eventIds = (events ?? []).map((e) => e.id)

  const { data: upcomingData } = await supabase
    .from("events")
    .select("id")
    .eq("organizer_id", organizerId)
    .gte("starts_at", new Date().toISOString())
    .eq("status", "published")

  if (eventIds.length === 0) {
    return {
      totalEvents: 0,
      totalTicketsSold: 0,
      totalRevenue: 0,
      upcomingEvents: upcomingData?.length ?? 0,
    }
  }

  const { data: orders } = await supabase
    .from("orders")
    .select("total_xof")
    .in("event_id", eventIds)
    .eq("status", "paid")

  const { data: tickets } = await supabase
    .from("tickets")
    .select("id")
    .in("event_id", eventIds)

  return {
    totalEvents: events?.length ?? 0,
    totalTicketsSold: tickets?.length ?? 0,
    totalRevenue: (orders ?? []).reduce((sum, o) => sum + o.total_xof, 0),
    upcomingEvents: upcomingData?.length ?? 0,
  }
}

export async function getOrganizerEvents(
  organizerId: string
): Promise<EventWithStats[]> {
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
    .eq("organizer_id", organizerId)
    .order("created_at", { ascending: false })

  if (error || !data) return []

  type RawTicketType = {
    id: string
    event_id: string
    name: string
    description: string | null
    price_xof: number
    quantity_total: number | null
    quantity_sold: number
    position: number
  }
  type RawEvent = (typeof data)[number]

  return data.map((event: RawEvent) => {
    const rawTickets = (
      event as unknown as { ticket_types: RawTicketType[] | null }
    ).ticket_types
    const ticketTypes = rawTickets ?? []
    const ticketsSold = ticketTypes.reduce((sum, t) => sum + t.quantity_sold, 0)
    const revenue = ticketTypes.reduce(
      (sum, t) => sum + t.quantity_sold * t.price_xof,
      0
    )

    const { ticket_types: _, ...eventFields } = event as typeof event & {
      ticket_types: unknown
    }

    return {
      ...eventFields,
      ticket_types: ticketTypes,
      tickets_sold: ticketsSold,
      revenue,
    } as EventWithStats
  })
}

export async function getOrganizerOrders(
  organizerId: string
): Promise<OrderWithEvent[]> {
  const supabase = await createClient()

  const { data: events } = await supabase
    .from("events")
    .select("id, title")
    .eq("organizer_id", organizerId)

  if (!events || events.length === 0) return []

  const eventIds = events.map((e) => e.id)
  const eventMap = Object.fromEntries(events.map((e) => [e.id, e.title]))

  const { data: orders, error } = await supabase
    .from("orders")
    .select(
      `
      *,
      order_items (
        id,
        quantity
      )
    `
    )
    .in("event_id", eventIds)
    .order("created_at", { ascending: false })

  if (error || !orders) return []

  return orders.map((order) => {
    const rawItems = (
      order as unknown as {
        order_items: { id: string; quantity: number }[] | null
      }
    ).order_items
    const items = rawItems ?? []
    const itemsCount = items.reduce((sum, i) => sum + i.quantity, 0)

    const { order_items: _, ...orderFields } = order as typeof order & {
      order_items: unknown
    }

    return {
      ...orderFields,
      event_title: eventMap[order.event_id] ?? "Événement inconnu",
      items_count: itemsCount,
    } as OrderWithEvent
  })
}

export async function getEventById(
  eventId: string,
  organizerId: string
): Promise<(Event & { ticket_types: TicketType[] }) | null> {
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
    .eq("id", eventId)
    .eq("organizer_id", organizerId)
    .single()

  if (error || !data) return null

  const rawTickets = (
    data as unknown as { ticket_types: TicketType[] | null }
  ).ticket_types
  const ticketTypes = (rawTickets ?? []).sort(
    (a, b) => a.position - b.position
  )

  const { ticket_types: _, ...eventFields } = data as typeof data & {
    ticket_types: unknown
  }

  return {
    ...eventFields,
    ticket_types: ticketTypes,
  } as Event & { ticket_types: TicketType[] }
}
