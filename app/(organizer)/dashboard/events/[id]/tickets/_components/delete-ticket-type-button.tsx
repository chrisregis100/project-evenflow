"use client"

import { useTransition } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { TrashIcon } from "@heroicons/react/24/outline"
import { Button } from "@/components/ui/button"
import { deleteTicketType } from "@/lib/actions/ticket-types"

interface DeleteTicketTypeButtonProps {
  ticketTypeId: string
  eventId: string
  name: string
  hasSales: boolean
}

export function DeleteTicketTypeButton({
  ticketTypeId,
  eventId,
  name,
  hasSales,
}: DeleteTicketTypeButtonProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  const handleDelete = () => {
    if (hasSales) {
      toast.error("Impossible de supprimer un type de billet avec des ventes")
      return
    }
    if (!confirm(`Supprimer le type de billet "${name}" ?`)) return

    startTransition(async () => {
      const result = await deleteTicketType(ticketTypeId, eventId)
      if (result?.error) {
        toast.error(result.error)
      } else {
        toast.success("Type de billet supprimé")
        router.refresh()
      }
    })
  }

  return (
    <Button
      variant="destructive"
      size="sm"
      disabled={isPending || hasSales}
      onClick={handleDelete}
      aria-label={`Supprimer ${name}`}
      title={hasSales ? "Impossible de supprimer — des billets ont été vendus" : undefined}
    >
      <TrashIcon className="size-3.5" />
    </Button>
  )
}
