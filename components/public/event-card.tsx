import Image from "next/image"
import Link from "next/link"
import { CalendarIcon, MapPinIcon, TagIcon } from "@heroicons/react/24/outline"
import type { PublicEvent } from "@/lib/queries/events"

interface EventCardProps {
  event: PublicEvent
}

const categoryColors: Record<string, string> = {
  Musique: "bg-purple-100 text-purple-700 border-purple-200",
  Festival: "bg-orange-100 text-orange-700 border-orange-200",
  Conférence: "bg-blue-100 text-blue-700 border-blue-200",
  Sport: "bg-green-100 text-green-700 border-green-200",
  Culture: "bg-rose-100 text-rose-700 border-rose-200",
  Autre: "bg-gray-100 text-gray-600 border-gray-200",
}

const categoryGradients: Record<string, string> = {
  Musique: "from-purple-400 to-indigo-500",
  Festival: "from-orange-400 to-yellow-500",
  Conférence: "from-blue-400 to-cyan-500",
  Sport: "from-green-400 to-emerald-500",
  Culture: "from-rose-400 to-pink-500",
  Autre: "from-gray-400 to-slate-500",
}

function formatDate(dateStr: string): { day: string; month: string; weekday: string } {
  const date = new Date(dateStr)
  return {
    day: date.toLocaleDateString("fr-FR", { day: "2-digit" }),
    month: date.toLocaleDateString("fr-FR", { month: "short" }).toUpperCase(),
    weekday: date.toLocaleDateString("fr-FR", { weekday: "short" }),
  }
}

function formatPrice(price: number | null): string {
  if (price === null) return "Prix non défini"
  if (price === 0) return "Gratuit"
  return `À partir de ${price.toLocaleString("fr-FR")} FCFA`
}

export function EventCard({ event }: EventCardProps) {
  const category = event.category ?? "Autre"
  const categoryColor = categoryColors[category] ?? categoryColors["Autre"]
  const categoryGradient = categoryGradients[category] ?? categoryGradients["Autre"]
  const { day, month } = formatDate(event.starts_at)
  const isFree = event.min_price === 0

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-black/5 shadow-sm hover:shadow-xl hover:shadow-orange-100/60 transition-all duration-300 hover:-translate-y-1">
      <div className="relative h-48 overflow-hidden bg-linear-to-br from-orange-100 to-yellow-50">
        {event.cover_url ? (
          <Image
            src={event.cover_url}
            alt={event.title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        ) : (
          <div
            className={`absolute inset-0 bg-linear-to-br ${categoryGradient} opacity-80`}
            aria-hidden="true"
          />
        )}

        <div className="absolute inset-0 bg-linear-to-t from-black/30 via-transparent to-transparent" aria-hidden="true" />

        <div
          className={`absolute top-3 left-3 inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium backdrop-blur-sm bg-white/90 ${categoryColor}`}
          aria-label={`Catégorie: ${category}`}
        >
          <TagIcon className="size-3" aria-hidden="true" />
          {category}
        </div>

        <div
          className="absolute top-3 right-3 flex flex-col items-center justify-center rounded-xl bg-white px-2.5 py-1.5 text-center shadow-md min-w-12"
          aria-label={`Date: ${day} ${month}`}
        >
          <span className="text-xl font-bold leading-none text-[#0B0B0F]" style={{ fontFamily: "var(--font-sora)" }}>
            {day}
          </span>
          <span className="text-[10px] font-semibold tracking-widest text-[#F97316] uppercase">
            {month}
          </span>
        </div>

        {isFree && (
          <div className="absolute bottom-3 right-3 rounded-full bg-green-500 px-2.5 py-0.5 text-xs font-bold text-white shadow">
            GRATUIT
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3
          className="line-clamp-2 text-base font-semibold text-[#0B0B0F] leading-snug mb-2"
          style={{ fontFamily: "var(--font-sora)" }}
        >
          {event.title}
        </h3>

        {event.location && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1.5">
            <MapPinIcon className="size-3.5 text-[#F97316] shrink-0" aria-hidden="true" />
            <span className="truncate">{event.location}</span>
          </div>
        )}

        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <CalendarIcon className="size-3.5 text-[#F97316] shrink-0" aria-hidden="true" />
          <time dateTime={event.starts_at}>
            {new Date(event.starts_at).toLocaleDateString("fr-FR", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </time>
        </div>

        <div className="mt-auto pt-4 flex items-center justify-between">
          <span
            className={`text-sm font-semibold ${isFree ? "text-green-600" : "text-[#C2410C]"}`}
          >
            {formatPrice(event.min_price)}
          </span>
          <Link
            href={`/events/${event.slug}`}
            className="inline-flex items-center gap-1 rounded-lg bg-[#F97316] px-3 py-1.5 text-xs font-semibold text-white transition-all hover:bg-[#C2410C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] focus-visible:ring-offset-2"
            aria-label={`Voir les détails de ${event.title}`}
          >
            Voir détails
          </Link>
        </div>
      </div>
    </article>
  )
}
