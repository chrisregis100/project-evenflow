import { createAdminClient } from "@/lib/supabase/admin"
import type { Profile, Event, Order } from "@/types/database"

export interface AdminStats {
  totalUsers: number
  totalOrganizers: number
  pendingOrganizers: number
  totalEventsPublished: number
  totalOrdersPaid: number
  totalRevenue: number
}

export interface OrganizerWithEmail extends Profile {
  email: string
}

export interface AdminUser extends Profile {
  email: string
}

export interface AdminEvent extends Event {
  organizer_name: string | null
  tickets_sold: number
  revenue: number
}

export interface AdminOrder extends Order {
  event_title: string
}

export async function getAdminStats(): Promise<AdminStats> {
  const supabase = createAdminClient()

  const [
    { count: totalUsers },
    { count: totalOrganizers },
    { count: pendingOrganizers },
    { count: totalEventsPublished },
    { count: totalOrdersPaid },
    { data: revenueData },
  ] = await Promise.all([
    supabase.from("profiles").select("*", { count: "exact", head: true }),
    supabase
      .from("profiles")
      .select("*", { count: "exact", head: true })
      .eq("role", "organizer"),
    supabase
      .from("profiles")
      .select("*", { count: "exact", head: true })
      .eq("organizer_status", "pending"),
    supabase
      .from("events")
      .select("*", { count: "exact", head: true })
      .eq("status", "published"),
    supabase
      .from("orders")
      .select("*", { count: "exact", head: true })
      .eq("status", "paid"),
    supabase.from("orders").select("total_xof").eq("status", "paid"),
  ])

  const totalRevenue = (revenueData ?? []).reduce(
    (sum, o) => sum + o.total_xof,
    0
  )

  return {
    totalUsers: totalUsers ?? 0,
    totalOrganizers: totalOrganizers ?? 0,
    pendingOrganizers: pendingOrganizers ?? 0,
    totalEventsPublished: totalEventsPublished ?? 0,
    totalOrdersPaid: totalOrdersPaid ?? 0,
    totalRevenue,
  }
}

async function fetchEmailsForIds(
  supabase: ReturnType<typeof createAdminClient>,
  ids: string[]
): Promise<Record<string, string>> {
  const emailMap: Record<string, string> = {}
  await Promise.all(
    ids.map(async (id) => {
      const { data } = await supabase.auth.admin.getUserById(id)
      if (data.user) emailMap[id] = data.user.email ?? ""
    })
  )
  return emailMap
}

export async function getPendingOrganizers(): Promise<OrganizerWithEmail[]> {
  const supabase = createAdminClient()

  const { data: profiles } = await supabase
    .from("profiles")
    .select("*")
    .eq("organizer_status", "pending")
    .order("created_at", { ascending: true })

  if (!profiles || profiles.length === 0) return []

  const emailMap = await fetchEmailsForIds(
    supabase,
    profiles.map((p) => p.id)
  )

  return profiles.map((p) => ({ ...p, email: emailMap[p.id] ?? "" }))
}

export async function getApprovedOrganizers(): Promise<OrganizerWithEmail[]> {
  const supabase = createAdminClient()

  const { data: profiles } = await supabase
    .from("profiles")
    .select("*")
    .eq("role", "organizer")
    .order("created_at", { ascending: false })

  if (!profiles || profiles.length === 0) return []

  const emailMap = await fetchEmailsForIds(
    supabase,
    profiles.map((p) => p.id)
  )

  return profiles.map((p) => ({ ...p, email: emailMap[p.id] ?? "" }))
}

export async function getAllUsers(
  page = 1,
  limit = 20
): Promise<{ users: AdminUser[]; total: number }> {
  const supabase = createAdminClient()

  const { data: authData } = await supabase.auth.admin.listUsers({
    page,
    perPage: limit,
  })

  if (!authData) return { users: [], total: 0 }

  const ids = authData.users.map((u) => u.id)

  const { data: profiles } = await supabase
    .from("profiles")
    .select("*")
    .in("id", ids)

  const profileMap = Object.fromEntries(
    (profiles ?? []).map((p) => [p.id, p])
  )

  const users: AdminUser[] = authData.users.map((u) => ({
    id: u.id,
    email: u.email ?? "",
    full_name: profileMap[u.id]?.full_name ?? null,
    role: profileMap[u.id]?.role ?? "user",
    organizer_status: profileMap[u.id]?.organizer_status ?? "none",
    org_name: profileMap[u.id]?.org_name ?? null,
    phone: profileMap[u.id]?.phone ?? null,
    created_at: profileMap[u.id]?.created_at ?? (u.created_at as string),
  }))

  const total = "total" in authData ? authData.total : authData.users.length
  return { users, total }
}

export async function getAllEvents(
  page = 1,
  limit = 20
): Promise<{ events: AdminEvent[]; total: number }> {
  const supabase = createAdminClient()
  const offset = (page - 1) * limit

  const { data: events, count } = await supabase
    .from("events")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1)

  if (!events) return { events: [], total: 0 }

  const organizerIds = [...new Set(events.map((e) => e.organizer_id))]
  const eventIds = events.map((e) => e.id)

  const [{ data: profiles }, { data: ticketTypes }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, full_name, org_name")
      .in("id", organizerIds),
    supabase
      .from("ticket_types")
      .select("event_id, quantity_sold, price_xof")
      .in("event_id", eventIds),
  ])

  const profileMap = Object.fromEntries(
    (profiles ?? []).map((p) => [p.id, p])
  )

  const statsMap: Record<string, { tickets_sold: number; revenue: number }> =
    {}
  for (const tt of ticketTypes ?? []) {
    if (!statsMap[tt.event_id])
      statsMap[tt.event_id] = { tickets_sold: 0, revenue: 0 }
    statsMap[tt.event_id].tickets_sold += tt.quantity_sold
    statsMap[tt.event_id].revenue += tt.quantity_sold * tt.price_xof
  }

  return {
    events: events.map((e) => ({
      ...e,
      organizer_name:
        profileMap[e.organizer_id]?.org_name ??
        profileMap[e.organizer_id]?.full_name ??
        null,
      tickets_sold: statsMap[e.id]?.tickets_sold ?? 0,
      revenue: statsMap[e.id]?.revenue ?? 0,
    })),
    total: count ?? 0,
  }
}

export async function getAllOrders(
  page = 1,
  limit = 20
): Promise<{ orders: AdminOrder[]; total: number }> {
  const supabase = createAdminClient()
  const offset = (page - 1) * limit

  const { data: orders, count } = await supabase
    .from("orders")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1)

  if (!orders) return { orders: [], total: 0 }

  const eventIds = [...new Set(orders.map((o) => o.event_id))]
  const { data: events } = await supabase
    .from("events")
    .select("id, title")
    .in("id", eventIds)

  const eventMap = Object.fromEntries(
    (events ?? []).map((e) => [e.id, e.title])
  )

  return {
    orders: orders.map((o) => ({
      ...o,
      event_title: eventMap[o.event_id] ?? "Événement inconnu",
    })),
    total: count ?? 0,
  }
}

export async function getRecentOrders(limit = 10): Promise<AdminOrder[]> {
  const supabase = createAdminClient()

  const { data: orders } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit)

  if (!orders) return []

  const eventIds = [...new Set(orders.map((o) => o.event_id))]
  const { data: events } = await supabase
    .from("events")
    .select("id, title")
    .in("id", eventIds)

  const eventMap = Object.fromEntries(
    (events ?? []).map((e) => [e.id, e.title])
  )

  return orders.map((o) => ({
    ...o,
    event_title: eventMap[o.event_id] ?? "Événement inconnu",
  }))
}
