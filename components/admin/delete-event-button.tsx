"use client"

import { useTransition } from "react"
import { TrashIcon } from "@heroicons/react/24/outline"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { adminDeleteEvent } from "@/lib/actions/admin"

interface DeleteEventButtonProps {
  eventId: string
  eventTitle: string
}

export function DeleteEventButton({ eventId, eventTitle }: DeleteEventButtonProps) {
  const [isPending, startTransition] = useTransition()

  const handleDelete = () => {
    if (!confirm(`Supprimer définitivement "${eventTitle}" ?`)) return

    startTransition(async () => {
      const result = await adminDeleteEvent(eventId)
      if (result.error) {
        toast.error(result.error)
      } else {
        toast.success("Événement supprimé")
      }
    })
  }

  return (
    <Button
      size="sm"
      variant="ghost"
      onClick={handleDelete}
      disabled={isPending}
      className="gap-1.5 text-muted-foreground hover:text-red-600"
      aria-label="Supprimer l'événement"
    >
      <TrashIcon className="size-4" />
      <span className="sr-only sm:not-sr-only">
        {isPending ? "…" : "Supprimer"}
      </span>
    </Button>
  )
}
