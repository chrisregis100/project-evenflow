import { CalendarDaysIcon } from "@heroicons/react/24/outline"
import { EventCard } from "@/components/public/event-card"
import type { PublicEvent } from "@/lib/queries/events"

interface EventsGridProps {
  events: PublicEvent[]
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-orange-50 mb-6">
        <CalendarDaysIcon className="size-10 text-[#F97316]" aria-hidden="true" />
      </div>
      <h3
        className="text-xl font-semibold text-[#0B0B0F] mb-2"
        style={{ fontFamily: "var(--font-sora)" }}
      >
        Aucun événement trouvé
      </h3>
      <p className="text-muted-foreground max-w-sm">
        Il n&apos;y a pas d&apos;événements correspondant à votre recherche pour
        le moment. Essayez d&apos;autres critères ou revenez plus tard.
      </p>
    </div>
  )
}

export function EventsGrid({ events }: EventsGridProps) {
  if (events.length === 0) return <EmptyState />

  return (
    <div
      className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
      role="list"
      aria-label={`${events.length} événement${events.length > 1 ? "s" : ""} disponible${events.length > 1 ? "s" : ""}`}
    >
      {events.map((event) => (
        <div key={event.id} role="listitem">
          <EventCard event={event} />
        </div>
      ))}
    </div>
  )
}
