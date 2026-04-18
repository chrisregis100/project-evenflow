import { notFound } from "next/navigation"
import Image from "next/image"
import type { Metadata } from "next"
import {
  CalendarIcon,
  MapPinIcon,
  TagIcon,
  UserCircleIcon,
  TicketIcon,
} from "@heroicons/react/24/outline"
import { getEventBySlug } from "@/lib/queries/events"
import { TicketSelector } from "@/components/public/ticket-selector"
import { formatDateTime } from "@/lib/utils/format"

interface EventPageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: EventPageProps): Promise<Metadata> {
  const { slug } = await params
  const event = await getEventBySlug(slug)

  if (!event) {
    return { title: "Événement introuvable" }
  }

  return {
    title: event.title,
    description:
      event.description ??
      `Réservez vos tickets pour ${event.title} sur Eventflow.`,
    openGraph: event.cover_url
      ? { images: [{ url: event.cover_url }] }
      : undefined,
  }
}

export default async function EventPage({ params }: EventPageProps) {
  const { slug } = await params
  const event = await getEventBySlug(slug)

  if (!event) notFound()

  const { ticket_types: ticketTypes, ...eventData } = event

  return (
    <div className="min-h-screen bg-[#FAFAF8]">
        <div className="relative h-[400px] w-full overflow-hidden bg-linear-to-br from-[#F97316] via-[#C2410C] to-[#0B0B0F]">
        {eventData.cover_url ? (
          <Image
            src={eventData.cover_url}
            alt={eventData.title}
            fill
            className="object-cover"
            priority
            sizes="100vw"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center opacity-10">
            <svg width="200" height="200" viewBox="0 0 200 200" aria-hidden="true">
              <defs>
                <pattern id="hero-dots" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
                  <circle cx="10" cy="10" r="2" fill="white" />
                </pattern>
              </defs>
              <rect width="200" height="200" fill="url(#hero-dots)" />
            </svg>
          </div>
        )}
        <div className="absolute inset-0 bg-linear-to-t from-black/60 via-black/20 to-transparent" />
        <div className="absolute bottom-6 left-0 right-0 container mx-auto px-4 md:px-6">
          {eventData.category && (
            <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-[#FBBF24] px-3 py-1 text-xs font-semibold text-[#0B0B0F]">
              <TagIcon className="size-3" aria-hidden="true" />
              {eventData.category}
            </span>
          )}
          <h1
            className="text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl md:text-4xl"
            style={{ fontFamily: "var(--font-sora)" }}
          >
            {eventData.title}
          </h1>
        </div>
      </div>

      <div className="container mx-auto px-4 py-10 md:px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-orange-50">
                    <CalendarIcon className="size-5 text-[#F97316]" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-[#0B0B0F]/50">Date & Heure</p>
                    <p className="mt-0.5 font-semibold text-[#0B0B0F]">
                      {formatDateTime(eventData.starts_at)}
                    </p>
                    {eventData.ends_at && (
                      <p className="text-sm text-[#0B0B0F]/60">
                        Fin : {formatDateTime(eventData.ends_at)}
                      </p>
                    )}
                  </div>
                </div>

                {eventData.location && (
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-orange-50">
                      <MapPinIcon className="size-5 text-[#F97316]" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-[#0B0B0F]/50">Lieu</p>
                      <p className="mt-0.5 font-semibold text-[#0B0B0F]">{eventData.location}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {eventData.description && (
              <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
                <h2
                  className="mb-4 text-lg font-bold text-[#0B0B0F]"
                  style={{ fontFamily: "var(--font-sora)" }}
                >
                  À propos de l&apos;événement
                </h2>
                <p className="leading-relaxed text-[#0B0B0F]/70 whitespace-pre-line">
                  {eventData.description}
                </p>
              </div>
            )}

            <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-linear-to-br from-[#F97316] to-[#C2410C] text-white">
                  <UserCircleIcon className="size-6" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-[#0B0B0F]/50">Organisé par</p>
                  <p className="font-semibold text-[#0B0B0F]">
                    Eventflow Organizer
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="sticky top-20 rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
              <div className="mb-5 flex items-center gap-2">
                <TicketIcon className="size-5 text-[#F97316]" aria-hidden="true" />
                <h2
                  className="text-lg font-bold text-[#0B0B0F]"
                  style={{ fontFamily: "var(--font-sora)" }}
                >
                  Réservez vos tickets
                </h2>
              </div>
              <TicketSelector event={eventData} ticketTypes={ticketTypes} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
