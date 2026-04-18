import { redirect } from "next/navigation"
import Link from "next/link"
import type { Metadata } from "next"
import {
  CalendarDaysIcon,
  TicketIcon,
  CurrencyDollarIcon,
  ClockIcon,
  ArrowRightIcon,
} from "@heroicons/react/24/outline"
import { createClient } from "@/lib/supabase/server"
import {
  getOrganizerStats,
  getOrganizerEvents,
  getOrganizerOrders,
} from "@/lib/queries/dashboard"
import { StatsCard } from "@/components/dashboard/stats-card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { formatPrice, formatDate } from "@/lib/utils/format"
import type { EventStatus } from "@/types/database"

export const metadata: Metadata = {
  title: "Tableau de bord — Eventflow",
}

const EVENT_STATUS_CONFIG: Record<
  EventStatus,
  { label: string; variant: "default" | "secondary" | "destructive" | "outline" }
> = {
  draft: { label: "Brouillon", variant: "secondary" },
  published: { label: "Publié", variant: "default" },
  cancelled: { label: "Annulé", variant: "destructive" },
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const [stats, events, orders] = await Promise.all([
    getOrganizerStats(user.id),
    getOrganizerEvents(user.id),
    getOrganizerOrders(user.id),
  ])

  const recentEvents = events.slice(0, 5)
  const recentOrders = orders.slice(0, 5)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Tableau de bord
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Vue d&apos;ensemble de votre activité
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard label="Total événements" value={stats.totalEvents} icon={CalendarDaysIcon} />
        <StatsCard label="Tickets vendus" value={stats.totalTicketsSold} icon={TicketIcon} />
        <StatsCard
          label="Revenus"
          value={formatPrice(stats.totalRevenue)}
          icon={CurrencyDollarIcon}
        />
        <StatsCard label="Événements à venir" value={stats.upcomingEvents} icon={ClockIcon} />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-heading text-base font-semibold">Événements récents</h2>
            <Button
              variant="ghost"
              size="sm"
              render={<Link href="/dashboard/events" className="flex items-center gap-1" />}
            >
              Voir tout
              <ArrowRightIcon className="size-3.5" />
            </Button>
          </div>

          {recentEvents.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm text-muted-foreground">Aucun événement pour le moment</p>
              <Button
                size="sm"
                className="mt-3"
                render={<Link href="/dashboard/events/nouveau" />}
              >
                Créer un événement
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {recentEvents.map((event) => {
                const statusConf = EVENT_STATUS_CONFIG[event.status]
                return (
                  <div
                    key={event.id}
                    className="flex items-center justify-between gap-3 rounded-lg p-2 hover:bg-muted/50"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">
                        {event.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(event.starts_at)}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="text-xs text-muted-foreground">
                        {event.tickets_sold} billets
                      </span>
                      <Badge variant={statusConf.variant}>{statusConf.label}</Badge>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-heading text-base font-semibold">Commandes récentes</h2>
            <Button
              variant="ghost"
              size="sm"
              render={<Link href="/dashboard/commandes" className="flex items-center gap-1" />}
            >
              Voir tout
              <ArrowRightIcon className="size-3.5" />
            </Button>
          </div>

          {recentOrders.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm text-muted-foreground">Aucune commande pour le moment</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between gap-3 rounded-lg p-2 hover:bg-muted/50"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">
                      {order.customer_name}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {order.event_title}
                    </p>
                  </div>
                  <div className="shrink-0 text-sm font-medium text-foreground">
                    {formatPrice(order.total_xof)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
