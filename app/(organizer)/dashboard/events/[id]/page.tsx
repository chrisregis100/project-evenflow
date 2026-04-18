import { redirect, notFound } from "next/navigation"
import Link from "next/link"
import type { Metadata } from "next"
import { ChevronLeftIcon } from "@heroicons/react/24/outline"
import { createClient } from "@/lib/supabase/server"
import { getEventById } from "@/lib/queries/dashboard"
import { Button } from "@/components/ui/button"
import { EventForm } from "@/components/dashboard/event-form"

export const metadata: Metadata = {
  title: "Modifier l'événement — Eventflow",
}

interface Props {
  params: Promise<{ id: string }>
}

export default async function EditEventPage({ params }: Props) {
  const { id } = await params

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const event = await getEventById(id, user.id)
  if (!event) notFound()

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon-sm"
          render={<Link href="/dashboard/events" aria-label="Retour aux événements" />}
        >
          <ChevronLeftIcon className="size-4" />
        </Button>
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">
            Modifier l&apos;événement
          </h1>
          <p className="mt-0.5 truncate text-sm text-muted-foreground">{event.title}</p>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card p-6">
        <EventForm event={event} />
      </div>
    </div>
  )
}
