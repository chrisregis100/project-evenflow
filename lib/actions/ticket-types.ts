"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"

const ticketTypeSchema = z.object({
  name: z.string().min(1, "Le nom est requis"),
  description: z.string().optional(),
  price_xof: z.coerce.number().min(0, "Le prix ne peut pas être négatif"),
  quantity_total: z.coerce.number().positive("La quantité doit être positive").nullable().optional(),
})

interface ActionResult {
  error?: string
}

async function verifyEventOwnership(eventId: string, userId: string): Promise<boolean> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("events")
    .select("id")
    .eq("id", eventId)
    .eq("organizer_id", userId)
    .single()
  return !!data
}

export async function createTicketType(
  eventId: string,
  formData: FormData
): Promise<ActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: "Non authentifié" }

  const isOwner = await verifyEventOwnership(eventId, user.id)
  if (!isOwner) return { error: "Événement introuvable ou accès refusé" }

  const quantityRaw = formData.get("quantity_total") as string
  const raw = {
    name: formData.get("name") as string,
    description: (formData.get("description") as string) || undefined,
    price_xof: formData.get("price_xof"),
    quantity_total: quantityRaw && quantityRaw.trim() !== "" ? quantityRaw : null,
  }

  const parsed = ticketTypeSchema.safeParse(raw)
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Données invalides" }
  }

  const admin = createAdminClient()

  const { data: lastTT } = await admin
    .from("ticket_types")
    .select("position")
    .eq("event_id", eventId)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle()

  const position = (lastTT?.position ?? -1) + 1

  const { error } = await admin.from("ticket_types").insert({
    event_id: eventId,
    name: parsed.data.name,
    description: parsed.data.description ?? null,
    price_xof: parsed.data.price_xof,
    quantity_total: parsed.data.quantity_total ?? null,
    position,
  })

  if (error) return { error: error.message }

  revalidatePath(`/dashboard/events/${eventId}/tickets`)
  return {}
}

export async function updateTicketType(
  ticketTypeId: string,
  eventId: string,
  formData: FormData
): Promise<ActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: "Non authentifié" }

  const isOwner = await verifyEventOwnership(eventId, user.id)
  if (!isOwner) return { error: "Accès refusé" }

  const quantityRaw = formData.get("quantity_total") as string
  const raw = {
    name: formData.get("name") as string,
    description: (formData.get("description") as string) || undefined,
    price_xof: formData.get("price_xof"),
    quantity_total: quantityRaw && quantityRaw.trim() !== "" ? quantityRaw : null,
  }

  const parsed = ticketTypeSchema.safeParse(raw)
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Données invalides" }
  }

  const admin = createAdminClient()
  const { error } = await admin
    .from("ticket_types")
    .update({
      name: parsed.data.name,
      description: parsed.data.description ?? null,
      price_xof: parsed.data.price_xof,
      quantity_total: parsed.data.quantity_total ?? null,
    })
    .eq("id", ticketTypeId)

  if (error) return { error: error.message }

  revalidatePath(`/dashboard/events/${eventId}/tickets`)
  return {}
}

export async function deleteTicketType(
  ticketTypeId: string,
  eventId: string
): Promise<ActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: "Non authentifié" }

  const isOwner = await verifyEventOwnership(eventId, user.id)
  if (!isOwner) return { error: "Accès refusé" }

  const admin = createAdminClient()

  const { data: tt } = await admin
    .from("ticket_types")
    .select("quantity_sold")
    .eq("id", ticketTypeId)
    .single()

  if (tt && tt.quantity_sold > 0) {
    return { error: "Impossible de supprimer un type de billet avec des ventes actives" }
  }

  const { error } = await admin.from("ticket_types").delete().eq("id", ticketTypeId)

  if (error) return { error: error.message }

  revalidatePath(`/dashboard/events/${eventId}/tickets`)
  return {}
}

export async function reorderTicketType(
  ticketTypeId: string,
  eventId: string,
  direction: "up" | "down"
): Promise<ActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: "Non authentifié" }

  const isOwner = await verifyEventOwnership(eventId, user.id)
  if (!isOwner) return { error: "Accès refusé" }

  const admin = createAdminClient()

  const { data: ticketTypes } = await admin
    .from("ticket_types")
    .select("id, position")
    .eq("event_id", eventId)
    .order("position", { ascending: true })

  if (!ticketTypes) return { error: "Erreur lors de la récupération des types de billets" }

  const currentIndex = ticketTypes.findIndex((tt) => tt.id === ticketTypeId)
  if (currentIndex === -1) return { error: "Type de billet introuvable" }

  const swapIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1
  if (swapIndex < 0 || swapIndex >= ticketTypes.length) return {}

  const current = ticketTypes[currentIndex]
  const swap = ticketTypes[swapIndex]

  await admin.from("ticket_types").update({ position: swap.position }).eq("id", current.id)
  await admin.from("ticket_types").update({ position: current.position }).eq("id", swap.id)

  revalidatePath(`/dashboard/events/${eventId}/tickets`)
  return {}
}
