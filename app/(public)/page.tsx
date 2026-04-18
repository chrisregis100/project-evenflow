import { Suspense } from "react"
import type { Metadata } from "next"
import { SparklesIcon } from "@heroicons/react/24/outline"
import { HeroSection } from "@/components/public/hero-section"
import { EventsGrid } from "@/components/public/events-grid"
import { SearchBar } from "@/components/public/search-bar"
import { getPublicEvents } from "@/lib/queries/events"
import { Skeleton } from "@/components/ui/skeleton"

export const metadata: Metadata = {
  title: "Accueil",
  description:
    "Découvrez les meilleurs événements près de chez vous. Achetez vos tickets en toute sécurité sur Eventflow.",
}

function EventsGridSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="flex flex-col overflow-hidden rounded-2xl ring-1 ring-black/5">
          <Skeleton className="h-48 w-full rounded-none" />
          <div className="flex flex-col gap-3 p-4">
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-2/3" />
            <div className="flex justify-between items-center pt-2">
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-8 w-24 rounded-lg" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

interface LandingPageProps {
  searchParams: Promise<{ search?: string; category?: string }>
}

export default async function LandingPage({ searchParams }: LandingPageProps) {
  const { search, category } = await searchParams
  const events = await getPublicEvents(search, category)

  return (
    <>
      <HeroSection />

      <section
        id="events"
        className="container mx-auto px-4 py-16 md:py-20"
        aria-labelledby="events-heading"
      >
        <div className="mb-10 flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-orange-50 px-4 py-1.5 text-sm font-medium text-[#C2410C] mb-4 border border-orange-100">
            <SparklesIcon className="size-4" aria-hidden="true" />
            Événements à la une
          </div>
          <h2
            id="events-heading"
            className="text-3xl font-extrabold tracking-tight text-[#0B0B0F] sm:text-4xl"
            style={{ fontFamily: "var(--font-sora)" }}
          >
            Prochains événements
          </h2>
          <p className="mt-3 text-muted-foreground max-w-xl">
            Explorez notre sélection d&apos;événements à venir. Des concerts aux
            conférences, trouvez l&apos;expérience qui vous correspond.
          </p>

          <div className="relative mt-2 w-16">
            <div className="h-1 w-full rounded-full bg-linear-to-r from-[#F97316] to-[#FBBF24]" />
          </div>
        </div>

        <div className="mb-8 rounded-2xl bg-white/80 p-4 shadow-sm ring-1 ring-black/5 backdrop-blur-sm">
          <Suspense>
            <SearchBar />
          </Suspense>
        </div>

        <Suspense fallback={<EventsGridSkeleton />}>
          <EventsGrid events={events} />
        </Suspense>

        {events.length > 0 && (
          <div className="mt-12 flex justify-center">
            <div className="text-sm text-muted-foreground">
              {events.length} événement{events.length > 1 ? "s" : ""} trouvé{events.length > 1 ? "s" : ""}
            </div>
          </div>
        )}
      </section>

      <section
        className="relative overflow-hidden py-16"
        style={{ background: "linear-gradient(135deg, #FEF3C7 0%, #FDE68A 50%, #FEF3C7 100%)" }}
        aria-label="Appel à l'action organisateurs"
      >
        <div className="absolute inset-0 opacity-5" aria-hidden="true">
          <svg width="100%" height="100%">
            <defs>
              <pattern id="cta-dots" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
                <circle cx="10" cy="10" r="2" fill="#C2410C" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#cta-dots)" />
          </svg>
        </div>
        <div className="relative container mx-auto px-4 text-center">
          <h2
            className="text-2xl font-extrabold text-[#0B0B0F] sm:text-3xl mb-3"
            style={{ fontFamily: "var(--font-sora)" }}
          >
            Vous organisez un événement ?
          </h2>
          <p className="text-[#0B0B0F]/70 mb-8 max-w-lg mx-auto">
            Rejoignez des centaines d&apos;organisateurs qui font confiance à
            Eventflow pour vendre leurs tickets en ligne.
          </p>
          <a
            href="/auth/register"
            className="inline-flex items-center gap-2 rounded-xl bg-[#F97316] px-8 py-3.5 text-base font-semibold text-white shadow-lg shadow-orange-200 hover:bg-[#C2410C] transition-all hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] focus-visible:ring-offset-2"
            aria-label="Créer un compte organisateur"
          >
            Commencer gratuitement
          </a>
        </div>
      </section>
    </>
  )
}
