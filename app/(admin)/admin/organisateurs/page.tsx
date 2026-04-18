import type { Metadata } from "next"
import {
  CheckCircleIcon,
  ClockIcon,
  EnvelopeIcon,
  BuildingOfficeIcon,
} from "@heroicons/react/24/outline"
import { ApprovalCard } from "@/components/admin/approval-card"
import { getPendingOrganizers, getApprovedOrganizers } from "@/lib/queries/admin"
import { formatDate } from "@/lib/utils/format"

export const metadata: Metadata = {
  title: "Admin — Organisateurs",
}

export default async function AdminOrganisateursPage() {
  const [pending, approved] = await Promise.all([
    getPendingOrganizers(),
    getApprovedOrganizers(),
  ])

  return (
    <div className="space-y-10">
      <div>
        <h1 className="font-heading text-2xl font-bold">Organisateurs</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Gérez les demandes d&apos;accès et les organisateurs approuvés
        </p>
      </div>

      <section>
        <div className="mb-4 flex items-center gap-2">
          <ClockIcon className="size-5" style={{ color: "#C05C44" }} />
          <h2 className="font-heading text-lg font-semibold">
            En attente d&apos;approbation
          </h2>
          {pending.length > 0 && (
            <span
              className="rounded-full px-2 py-0.5 text-xs font-bold text-white"
              style={{ backgroundColor: "#C05C44" }}
            >
              {pending.length}
            </span>
          )}
        </div>

        {pending.length === 0 ? (
          <div className="rounded-xl border border-dashed py-12 text-center">
            <ClockIcon className="mx-auto mb-2 size-8 text-muted-foreground/40" />
            <p className="text-sm text-muted-foreground">
              Aucune demande en attente
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {pending.map((organizer) => (
              <ApprovalCard key={organizer.id} organizer={organizer} />
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="mb-4 flex items-center gap-2">
          <CheckCircleIcon className="size-5 text-emerald-600" />
          <h2 className="font-heading text-lg font-semibold">
            Organisateurs approuvés
          </h2>
          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-700">
            {approved.length}
          </span>
        </div>

        {approved.length === 0 ? (
          <div className="rounded-xl border border-dashed py-12 text-center">
            <p className="text-sm text-muted-foreground">
              Aucun organisateur approuvé
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border">
            <table className="w-full text-sm">
              <thead className="border-b bg-muted/40">
                <tr>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                    Nom
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                    Organisation
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                    Contact
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                    Inscrit le
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {approved.map((org) => (
                  <tr key={org.id} className="hover:bg-muted/20">
                    <td className="px-4 py-3 font-medium">
                      {org.full_name ?? "—"}
                    </td>
                    <td className="px-4 py-3">
                      {org.org_name ? (
                        <div className="flex items-center gap-1.5 text-muted-foreground">
                          <BuildingOfficeIcon className="size-3.5 shrink-0" />
                          {org.org_name}
                        </div>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5 text-muted-foreground">
                        <EnvelopeIcon className="size-3.5 shrink-0" />
                        {org.email || "—"}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {formatDate(org.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
