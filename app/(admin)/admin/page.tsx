import type { Metadata } from "next"
import Link from "next/link"
import {
  UsersIcon,
  UserGroupIcon,
  ClockIcon,
  CalendarDaysIcon,
  ShoppingBagIcon,
  BanknotesIcon,
  ArrowRightIcon,
} from "@heroicons/react/24/outline"
import { Badge } from "@/components/ui/badge"
import { getAdminStats, getRecentOrders } from "@/lib/queries/admin"
import { formatPrice, formatDate } from "@/lib/utils/format"

export const metadata: Metadata = {
  title: "Admin — Vue d'ensemble",
}

const ORDER_STATUS_LABELS: Record<string, string> = {
  pending: "En attente",
  paid: "Payée",
  failed: "Échouée",
  cancelled: "Annulée",
}

const ORDER_STATUS_VARIANTS: Record<
  string,
  "default" | "secondary" | "destructive" | "outline"
> = {
  pending: "secondary",
  paid: "default",
  failed: "destructive",
  cancelled: "outline",
}

interface StatCardProps {
  label: string
  value: string | number
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>
  accent?: boolean
}

function StatCard({ label, value, icon: Icon, accent }: StatCardProps) {
  return (
    <div className="rounded-xl border bg-card p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="mt-1 text-2xl font-bold tracking-tight">{value}</p>
        </div>
        <div
          className="flex size-10 items-center justify-center rounded-lg"
          style={{ backgroundColor: accent ? "#C05C4420" : "hsl(var(--muted))" }}
        >
          <Icon
            className="size-5"
            style={{ color: accent ? "#C05C44" : "hsl(var(--muted-foreground))" }}
          />
        </div>
      </div>
    </div>
  )
}

export default async function AdminPage() {
  const [stats, recentOrders] = await Promise.all([
    getAdminStats(),
    getRecentOrders(10),
  ])

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-bold">Vue d&apos;ensemble</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Tableau de bord administrateur Eventflow
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="Utilisateurs inscrits"
          value={stats.totalUsers.toLocaleString("fr-FR")}
          icon={UsersIcon}
        />
        <StatCard
          label="Organisateurs approuvés"
          value={stats.totalOrganizers.toLocaleString("fr-FR")}
          icon={UserGroupIcon}
        />
        <StatCard
          label="En attente d'approbation"
          value={stats.pendingOrganizers}
          icon={ClockIcon}
          accent
        />
        <StatCard
          label="Événements publiés"
          value={stats.totalEventsPublished.toLocaleString("fr-FR")}
          icon={CalendarDaysIcon}
        />
        <StatCard
          label="Commandes payées"
          value={stats.totalOrdersPaid.toLocaleString("fr-FR")}
          icon={ShoppingBagIcon}
        />
        <StatCard
          label="Revenus totaux"
          value={formatPrice(stats.totalRevenue)}
          icon={BanknotesIcon}
          accent
        />
      </div>

      {stats.pendingOrganizers > 0 && (
        <div
          className="flex items-center justify-between rounded-xl border p-4"
          style={{ borderColor: "#C05C4440", backgroundColor: "#C05C4408" }}
        >
          <div className="flex items-center gap-3">
            <ClockIcon className="size-5 shrink-0" style={{ color: "#C05C44" }} />
            <p className="text-sm font-medium">
              <span style={{ color: "#C05C44" }} className="font-bold">
                {stats.pendingOrganizers} organisateur
                {stats.pendingOrganizers > 1 ? "s" : ""}
              </span>{" "}
              en attente d&apos;approbation
            </p>
          </div>
          <Link
            href="/admin/organisateurs"
            className="flex items-center gap-1 text-sm font-medium"
            style={{ color: "#C05C44" }}
          >
            Gérer
            <ArrowRightIcon className="size-4" />
          </Link>
        </div>
      )}

      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-heading text-lg font-semibold">
            Activité récente
          </h2>
          <Link
            href="/admin/commandes"
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            Toutes les commandes
            <ArrowRightIcon className="size-3.5" />
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div className="rounded-xl border py-12 text-center">
            <p className="text-sm text-muted-foreground">
              Aucune commande pour le moment
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border">
            <table className="w-full text-sm">
              <thead className="border-b bg-muted/40">
                <tr>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                    Client
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                    Événement
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                    Montant
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                    Statut
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-muted/20">
                    <td className="px-4 py-3">
                      <p className="font-medium">{order.customer_name}</p>
                      <p className="text-xs text-muted-foreground">
                        {order.customer_email}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {order.event_title}
                    </td>
                    <td className="px-4 py-3 font-medium">
                      {formatPrice(order.total_xof)}
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          ORDER_STATUS_VARIANTS[order.status] ?? "outline"
                        }
                      >
                        {ORDER_STATUS_LABELS[order.status] ?? order.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {formatDate(order.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
