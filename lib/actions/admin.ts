"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"

interface ActionResult {
  error?: string
}

async function verifyAdmin(): Promise<{ error: string } | { userId: string }> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { error: "Non authentifié" }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single()

  if (profile?.role !== "admin") return { error: "Accès refusé" }

  return { userId: user.id }
}

export async function approveOrganizer(
  profileId: string
): Promise<ActionResult> {
  const check = await verifyAdmin()
  if ("error" in check) return check

  const admin = createAdminClient()
  const { error } = await admin
    .from("profiles")
    .update({ role: "organizer", organizer_status: "approved" })
    .eq("id", profileId)

  if (error) return { error: error.message }

  revalidatePath("/admin/organisateurs")
  return {}
}

export async function rejectOrganizer(
  profileId: string
): Promise<ActionResult> {
  const check = await verifyAdmin()
  if ("error" in check) return check

  const admin = createAdminClient()
  const { error } = await admin
    .from("profiles")
    .update({ organizer_status: "rejected" })
    .eq("id", profileId)

  if (error) return { error: error.message }

  revalidatePath("/admin/organisateurs")
  return {}
}

export async function suspendUser(profileId: string): Promise<ActionResult> {
  const check = await verifyAdmin()
  if ("error" in check) return check

  const { userId } = check as { userId: string }
  if (profileId === userId) return { error: "Impossible de se suspendre soi-même" }

  const admin = createAdminClient()
  const { error } = await admin
    .from("profiles")
    .update({ role: "user" })
    .eq("id", profileId)

  if (error) return { error: error.message }

  revalidatePath("/admin/utilisateurs")
  return {}
}

export async function adminDeleteEvent(eventId: string): Promise<ActionResult> {
  const check = await verifyAdmin()
  if ("error" in check) return check

  const admin = createAdminClient()
  const { error } = await admin.from("events").delete().eq("id", eventId)

  if (error) return { error: error.message }

  revalidatePath("/admin/evenements")
  return {}
}

export async function adminCancelOrder(orderId: string): Promise<ActionResult> {
  const check = await verifyAdmin()
  if ("error" in check) return check

  const admin = createAdminClient()
  const { error } = await admin
    .from("orders")
    .update({ status: "cancelled" })
    .eq("id", orderId)

  if (error) return { error: error.message }

  revalidatePath("/admin/commandes")
  return {}
}
