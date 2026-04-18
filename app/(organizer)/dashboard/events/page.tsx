import { redirect } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import type { Metadata } from "next"
import {
  PlusIcon,
  PencilIcon,
  TicketIcon,
  CalendarDaysIcon,
} from "@heroicons/react/24/outline"
import { createClient } from "@/lib/supabase/server"
import { getOrganizerEvents } from "@/lib/queries/dashboard"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { formatDate, formatPrice } from "@/lib/utils/format"
import { EventStatusToggle } from "./_components/event-status-toggle"
import { DeleteEventButton } from "./_components/delete-event-button"
import type { EventStatus } from "@/types/database"

export const metadata: Metadata = {
  title: "Mes événements — Eventflow",
}

const STATUS_CONFIG: Record<
  EventStatus,
  { label: string; variant: "default" | "secondary" | "destructive" | "outline" }
> = {
  draft: { label: "Brouillon", variant: "secondary" },
  published: { label: "Publié", variant: "default" },
  cancelled: { label: "Annulé", variant: "destructive" },
}

export default async function DashboardEventsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const events = await getOrganizerEvents(user.id)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Mes événements</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {events.length} événement{events.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Button
          render={
            <Link href="/dashboard/events/nouveau" className="flex items-center gap-1.5" />
          }
        >
          <PlusIcon className="size-4" />
          Créer un événement
        </Button>
      </div>

      {events.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card py-20">
          <div className="flex size-14 items-center justify-center rounded-xl bg-[#F97316]/10">
            <CalendarDaysIcon className="size-7 text-[#F97316]" />
          </div>
          <h2 className="mt-4 font-heading text-lg font-semibold">Aucun événement</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Commencez par créer votre premier événement
          </p>
          <Button
            className="mt-5"
            render={<Link href="/dashboard/events/nouveau" />}
          >
            Créer un événement
          </Button>
        </div>
      ) : (
        <div className="rounded-xl border border-border bg-card">
          <div className="divide-y divide-border">
            {events.map((event) => {
              const statusConf = STATUS_CONFIG[event.status]
              return (
                <div
                  key={event.id}
                  className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center"
                >
                  <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-muted">
                    {event.cover_url ? (
                      <Image
                        src={event.cover_url}
                        alt={event.title}
                        fill
                        className="object-cover"
                        sizes="96px"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <CalendarDaysIcon className="size-6 text-muted-foreground" />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium text-foreground">{event.title}</p>
                      <Badge variant={statusConf.variant}>{statusConf.label}</Badge>
                      {event.category && <Badge variant="outline">{event.category}</Badge>}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      <span>{formatDate(event.starts_at)}</span>
                      {event.location && <span>{event.location}</span>}
                      <span>
                        <span className="font-medium text-foreground">
                          {event.tickets_sold}
                        </span>{" "}
                        billet{event.tickets_sold !== 1 ? "s" : ""} vendu
                        {event.tickets_sold !== 1 ? "s" : ""}
                      </span>
                      <span className="font-medium text-foreground">
                        {formatPrice(event.revenue)}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      render={
                        <Link
                          href={`/dashboard/events/${event.id}/tickets`}
                          className="flex items-center gap-1"
                        />
                      }
                    >
                      <TicketIcon className="size-3.5" />
                      Billets
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      render={
                        <Link
                          href={`/dashboard/events/${event.id}`}
                          className="flex items-center gap-1"
                        />
                      }
                    >
                      <PencilIcon className="size-3.5" />
                      Modifier
                    </Button>
                    <EventStatusToggle eventId={event.id} currentStatus={event.status} />
                    <DeleteEventButton eventId={event.id} title={event.title} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
