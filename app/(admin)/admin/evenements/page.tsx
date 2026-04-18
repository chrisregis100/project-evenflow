import type { Metadata } from "next"
import { Badge } from "@/components/ui/badge"
import { getAllEvents } from "@/lib/queries/admin"
import { formatDate, formatPrice } from "@/lib/utils/format"
import { DeleteEventButton } from "@/components/admin/delete-event-button"

export const metadata: Metadata = {
  title: "Admin — Événements",
}

interface PageProps {
  searchParams: Promise<{ page?: string }>
}

const STATUS_LABELS: Record<string, string> = {
  draft: "Brouillon",
  published: "Publié",
  cancelled: "Annulé",
}

const STATUS_VARIANTS: Record<
  string,
  "default" | "secondary" | "destructive" | "outline"
> = {
  draft: "secondary",
  published: "default",
  cancelled: "destructive",
}

const LIMIT = 20

export default async function AdminEvenementsPage({ searchParams }: PageProps) {
  const { page: pageParam } = await searchParams
  const page = Math.max(1, parseInt(pageParam ?? "1", 10))

  const { events, total } = await getAllEvents(page, LIMIT)
  const totalPages = Math.ceil(total / LIMIT)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold">Événements</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {total.toLocaleString("fr-FR")} événement{total > 1 ? "s" : ""}
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border">
        <table className="w-full text-sm">
          <thead className="border-b bg-muted/40">
            <tr>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                Titre
              </th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                Organisateur
              </th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                Date
              </th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                Statut
              </th>
              <th className="px-4 py-3 text-right font-medium text-muted-foreground">
                Billets vendus
              </th>
              <th className="px-4 py-3 text-right font-medium text-muted-foreground">
                Revenus
              </th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {events.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-12 text-center text-muted-foreground"
                >
                  Aucun événement
                </td>
              </tr>
            ) : (
              events.map((event) => (
                <tr key={event.id} className="hover:bg-muted/20">
                  <td className="px-4 py-3">
                    <p className="font-medium">{event.title}</p>
                    {event.location && (
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {event.location}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {event.organizer_name ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {formatDate(event.starts_at)}
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      variant={STATUS_VARIANTS[event.status] ?? "outline"}
                    >
                      {STATUS_LABELS[event.status] ?? event.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right font-medium">
                    {event.tickets_sold.toLocaleString("fr-FR")}
                  </td>
                  <td className="px-4 py-3 text-right font-medium">
                    {formatPrice(event.revenue)}
                  </td>
                  <td className="px-4 py-3">
                    <DeleteEventButton
                      eventId={event.id}
                      eventTitle={event.title}
                    />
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
