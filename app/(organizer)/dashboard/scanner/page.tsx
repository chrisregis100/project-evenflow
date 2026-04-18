import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { ScannerInterface } from "@/components/dashboard/scanner-interface"
import type { Event } from "@/types/database"

export const metadata: Metadata = {
  title: "Scanner de tickets — Eventflow",
}

export type ScannerEvent = Pick<Event, "id" | "title" | "starts_at" | "status">

export default async function ScannerPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect("/login")

  const { data: events } = await supabase
    .from("events")
    .select("id, title, starts_at, status")
    .eq("organizer_id", user.id)
    .order("starts_at", { ascending: false })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Scanner de tickets
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Scannez les QR codes ou saisissez les codes manuellement pour valider l&apos;entrée
        </p>
      </div>

      <ScannerInterface events={(events ?? []) as ScannerEvent[]} />
    </div>
  )
}
