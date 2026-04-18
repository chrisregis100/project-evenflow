"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"

const eventSchema = z.object({
  title: z.string().min(3, "Le titre doit contenir au moins 3 caractères"),
  description: z.string().optional(),
  category: z.string().optional(),
  location: z.string().optional(),
  starts_at: z.string().min(1, "La date de début est requise"),
  ends_at: z.string().optional(),
  is_public: z.coerce.boolean().default(false),
})

interface ActionResult {
  error?: string
}

function generateSlugBase(title: string): string {
  return title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
}

async function generateUniqueSlug(title: string, excludeId?: string): Promise<string> {
  const admin = createAdminClient()
  const base = generateSlugBase(title) || "evenement"
  let slug = base
  let attempts = 0

  while (attempts < 10) {
    let query = admin.from("events").select("id").eq("slug", slug)
    if (excludeId) query = query.neq("id", excludeId)
    const { data } = await query
    if (!data || data.length === 0) return slug
    const suffix = Math.random().toString(36).slice(2, 6)
    slug = `${base}-${suffix}`
    attempts++
  }

  throw new Error("Impossible de générer un slug unique")
}

async function uploadCoverImage(file: File, organizerId: string): Promise<string | null> {
  const admin = createAdminClient()
  const ext = file.name.split(".").pop() ?? "jpg"
  const filename = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
  const path = `${organizerId}/${filename}`

  const { error } = await admin.storage
    .from("event-covers")
    .upload(path, file, { contentType: file.type, upsert: false })

  if (error) return null

  const { data } = admin.storage.from("event-covers").getPublicUrl(path)
  return data.publicUrl
}

export async function createEvent(formData: FormData): Promise<ActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: "Non authentifié" }

  const raw = {
    title: formData.get("title") as string,
    description: (formData.get("description") as string) || undefined,
    category: (formData.get("category") as string) || undefined,
    location: (formData.get("location") as string) || undefined,
    starts_at: formData.get("starts_at") as string,
    ends_at: (formData.get("ends_at") as string) || undefined,
    is_public: formData.get("is_public"),
  }

  const parsed = eventSchema.safeParse(raw)
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Données invalides" }
  }

  const admin = createAdminClient()
  const slug = await generateUniqueSlug(parsed.data.title)

  let coverUrl: string | null = null
  const coverFile = formData.get("cover") as File | null
  if (coverFile && coverFile.size > 0) {
    coverUrl = await uploadCoverImage(coverFile, user.id)
  }

  const { error } = await admin.from("events").insert({
    organizer_id: user.id,
    slug,
    title: parsed.data.title,
    description: parsed.data.description ?? null,
    category: parsed.data.category ?? null,
    location: parsed.data.location ?? null,
    starts_at: parsed.data.starts_at,
    ends_at: parsed.data.ends_at ?? null,
    is_public: parsed.data.is_public,
    cover_url: coverUrl,
    status: "draft",
  })

  if (error) return { error: error.message }

  revalidatePath("/dashboard/events")
  redirect("/dashboard/events")
}

export async function updateEvent(eventId: string, formData: FormData): Promise<ActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: "Non authentifié" }

  const { data: existing } = await supabase
    .from("events")
    .select("id, organizer_id, cover_url")
    .eq("id", eventId)
    .eq("organizer_id", user.id)
    .single()

  if (!existing) return { error: "Événement introuvable ou accès refusé" }

  const raw = {
    title: formData.get("title") as string,
    description: (formData.get("description") as string) || undefined,
    category: (formData.get("category") as string) || undefined,
    location: (formData.get("location") as string) || undefined,
    starts_at: formData.get("starts_at") as string,
    ends_at: (formData.get("ends_at") as string) || undefined,
    is_public: formData.get("is_public"),
  }

  const parsed = eventSchema.safeParse(raw)
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Données invalides" }
  }

  const admin = createAdminClient()
  const slug = await generateUniqueSlug(parsed.data.title, eventId)

  let coverUrl = existing.cover_url
  const coverFile = formData.get("cover") as File | null
  if (coverFile && coverFile.size > 0) {
    const uploaded = await uploadCoverImage(coverFile, user.id)
    if (uploaded) coverUrl = uploaded
  }

  const { error } = await admin
    .from("events")
    .update({
      slug,
      title: parsed.data.title,
      description: parsed.data.description ?? null,
      category: parsed.data.category ?? null,
      location: parsed.data.location ?? null,
      starts_at: parsed.data.starts_at,
      ends_at: parsed.data.ends_at ?? null,
      is_public: parsed.data.is_public,
      cover_url: coverUrl,
    })
    .eq("id", eventId)

  if (error) return { error: error.message }

  revalidatePath("/dashboard/events")
  revalidatePath(`/dashboard/events/${eventId}`)
  redirect("/dashboard/events")
}

export async function deleteEvent(eventId: string): Promise<ActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: "Non authentifié" }

  const { data: existing } = await supabase
    .from("events")
    .select("id, organizer_id")
    .eq("id", eventId)
    .eq("organizer_id", user.id)
    .single()

  if (!existing) return { error: "Événement introuvable ou accès refusé" }

  const admin = createAdminClient()
  const { error } = await admin.from("events").delete().eq("id", eventId)

  if (error) return { error: error.message }

  revalidatePath("/dashboard/events")
  return {}
}

export async function toggleEventStatus(
  eventId: string,
  newStatus: "draft" | "published" | "cancelled"
): Promise<ActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: "Non authentifié" }

  const { data: existing } = await supabase
    .from("events")
    .select("id, organizer_id")
    .eq("id", eventId)
    .eq("organizer_id", user.id)
    .single()

  if (!existing) return { error: "Événement introuvable ou accès refusé" }

  const admin = createAdminClient()
  const { error } = await admin
    .from("events")
    .update({ status: newStatus })
    .eq("id", eventId)

  if (error) return { error: error.message }

  revalidatePath("/dashboard/events")
  return {}
}
