"use client"

import { useState, useTransition } from "react"
import { CheckIcon, XMarkIcon, EnvelopeIcon, PhoneIcon, BuildingOfficeIcon } from "@heroicons/react/24/outline"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { approveOrganizer, rejectOrganizer } from "@/lib/actions/admin"
import { formatDate } from "@/lib/utils/format"
import type { OrganizerWithEmail } from "@/lib/queries/admin"

interface ApprovalCardProps {
  organizer: OrganizerWithEmail
}

export function ApprovalCard({ organizer }: ApprovalCardProps) {
  const [isPendingApprove, startApprove] = useTransition()
  const [isPendingReject, startReject] = useTransition()
  const [dismissed, setDismissed] = useState(false)

  if (dismissed) return null

  const handleApprove = () => {
    startApprove(async () => {
      const result = await approveOrganizer(organizer.id)
      if (result.error) {
        toast.error(result.error)
      } else {
        toast.success(`${organizer.full_name ?? "Organisateur"} approuvé avec succès`)
        setDismissed(true)
      }
    })
  }

  const handleReject = () => {
    startReject(async () => {
      const result = await rejectOrganizer(organizer.id)
      if (result.error) {
        toast.error(result.error)
      } else {
        toast.success(`Demande de ${organizer.full_name ?? "l'organisateur"} rejetée`)
        setDismissed(true)
      }
    })
  }

  return (
    <div className="rounded-xl border bg-card p-5 shadow-sm transition-all">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <p className="font-semibold">
            {organizer.full_name ?? "Nom non renseigné"}
          </p>
          {organizer.org_name && (
            <div className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
              <BuildingOfficeIcon className="size-3.5 shrink-0" />
              {organizer.org_name}
            </div>
          )}
        </div>
        <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-700">
          En attente
        </span>
      </div>

      <div className="space-y-1.5 text-sm text-muted-foreground">
        <div className="flex items-center gap-2">
          <EnvelopeIcon className="size-4 shrink-0" />
          <span>{organizer.email || "—"}</span>
        </div>
        {organizer.phone && (
          <div className="flex items-center gap-2">
            <PhoneIcon className="size-4 shrink-0" />
            <span>{organizer.phone}</span>
          </div>
        )}
      </div>

      <p className="mt-3 text-xs text-muted-foreground">
        Inscrit le {formatDate(organizer.created_at)}
      </p>

      <div className="mt-4 flex gap-2">
        <Button
          size="sm"
          onClick={handleApprove}
          disabled={isPendingApprove || isPendingReject}
          className="flex-1 gap-1.5 bg-emerald-600 text-white hover:bg-emerald-700"
        >
          <CheckIcon className="size-4" />
          {isPendingApprove ? "En cours…" : "Approuver"}
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={handleReject}
          disabled={isPendingApprove || isPendingReject}
          className="flex-1 gap-1.5 border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
        >
          <XMarkIcon className="size-4" />
          {isPendingReject ? "En cours…" : "Rejeter"}
        </Button>
      </div>
    </div>
  )
}
