import type { Metadata } from "next"
import { getAllUsers } from "@/lib/queries/admin"
import { formatDate } from "@/lib/utils/format"
import { SuspendUserButton } from "@/components/admin/suspend-user-button"

export const metadata: Metadata = {
  title: "Admin — Utilisateurs",
}

interface PageProps {
  searchParams: Promise<{ page?: string }>
}

const ROLE_LABELS: Record<string, string> = {
  user: "Utilisateur",
  organizer: "Organisateur",
  admin: "Admin",
}

const ROLE_CLASSES: Record<string, string> = {
  user: "bg-gray-100 text-gray-700",
  organizer: "bg-orange-100 text-orange-700",
  admin: "bg-purple-100 text-purple-700",
}

const STATUS_LABELS: Record<string, string> = {
  none: "—",
  pending: "En attente",
  approved: "Approuvé",
  rejected: "Rejeté",
}

const STATUS_CLASSES: Record<string, string> = {
  none: "bg-gray-50 text-gray-500",
  pending: "bg-amber-100 text-amber-700",
  approved: "bg-emerald-100 text-emerald-700",
  rejected: "bg-red-100 text-red-700",
}

const LIMIT = 20

export default async function AdminUtilisateursPage({ searchParams }: PageProps) {
  const { page: pageParam } = await searchParams
  const page = Math.max(1, parseInt(pageParam ?? "1", 10))

  const { users, total } = await getAllUsers(page, LIMIT)
  const totalPages = Math.ceil(total / LIMIT)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold">Utilisateurs</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {total.toLocaleString("fr-FR")} utilisateur{total > 1 ? "s" : ""} inscrits
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border">
        <table className="w-full text-sm">
          <thead className="border-b bg-muted/40">
            <tr>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                Nom
              </th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                Email
              </th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                Rôle
              </th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                Statut organisateur
              </th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                Inscrit le
              </th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {users.map((user) => (
              <tr key={user.id} className="hover:bg-muted/20">
                <td className="px-4 py-3 font-medium">
                  {user.full_name ?? "—"}
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {user.email}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${ROLE_CLASSES[user.role] ?? ROLE_CLASSES.user}`}
                  >
                    {ROLE_LABELS[user.role] ?? user.role}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {user.organizer_status !== "none" ? (
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_CLASSES[user.organizer_status] ?? STATUS_CLASSES.none}`}
                    >
                      {STATUS_LABELS[user.organizer_status] ?? user.organizer_status}
                    </span>
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {formatDate(user.created_at)}
                </td>
                <td className="px-4 py-3">
                  {user.role !== "admin" && (
                    <SuspendUserButton userId={user.id} />
                  )}
                </td>
              </tr>
            ))}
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
