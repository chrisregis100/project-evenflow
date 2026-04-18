import Link from "next/link"
import type { Metadata } from "next"
import { ChevronLeftIcon } from "@heroicons/react/24/outline"
import { Button } from "@/components/ui/button"
import { EventForm } from "@/components/dashboard/event-form"

export const metadata: Metadata = {
  title: "Nouvel événement — Eventflow",
}

export default function NouvelEvenementPage() {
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
            Créer un événement
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Remplissez les informations de votre événement
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card p-6">
        <EventForm />
      </div>
    </div>
  )
}
