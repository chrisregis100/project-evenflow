import type { Metadata } from "next"
import { Badge } from "@/components/ui/badge"
import { getAllOrders } from "@/lib/queries/admin"
import { formatDate, formatPrice } from "@/lib/utils/format"
import { CancelOrderButton } from "@/components/admin/cancel-order-button"

export const metadata: Metadata = {
  title: "Admin — Commandes",
}

interface PageProps {
  searchParams: Promise<{ page?: string }>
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

const LIMIT = 20

export default async function AdminCommandesPage({ searchParams }: PageProps) {
  const { page: pageParam } = await searchParams
  const page = Math.max(1, parseInt(pageParam ?? "1", 10))

  const { orders, total } = await getAllOrders(page, LIMIT)
  const totalPages = Math.ceil(total / LIMIT)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold">Commandes</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {total.toLocaleString("fr-FR")} commande{total > 1 ? "s" : ""}
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border">
        <table className="w-full text-sm">
          <thead className="border-b bg-muted/40">
            <tr>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                Référence
              </th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                Client
              </th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                Événement
              </th>
              <th className="px-4 py-3 text-right font-medium text-muted-foreground">
                Total
              </th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                Statut
              </th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                Date
              </th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {orders.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-12 text-center text-muted-foreground"
                >
                  Aucune commande
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr key={order.id} className="hover:bg-muted/20">
                  <td className="px-4 py-3">
                    <code className="rounded bg-muted px-1.5 py-0.5 text-xs font-mono">
                      {order.id.slice(0, 8).toUpperCase()}
                    </code>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium">{order.customer_name}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {order.customer_email}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {order.event_title}
                  </td>
                  <td className="px-4 py-3 text-right font-medium">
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
                  <td className="px-4 py-3">
                    {order.status !== "cancelled" && (
                      <CancelOrderButton orderId={order.id} />
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Page {page} sur {totalPages}
          </p>
          <div className="flex gap-2">
            {page > 1 && (
              <a
                href={`?page=${page - 1}`}
                className="rounded-lg border px-3 py-1.5 text-sm font-medium hover:bg-muted/50"
              >
                Précédent
              </a>
            )}
            {page < totalPages && (
              <a
                href={`?page=${page + 1}`}
                className="rounded-lg border px-3 py-1.5 text-sm font-medium hover:bg-muted/50"
              >
                Suivant
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
