"use client"

import { useTransition } from "react"
import { toast } from "sonner"
import { TrashIcon } from "@heroicons/react/24/outline"
import { Button } from "@/components/ui/button"
import { deleteEvent } from "@/lib/actions/events"

interface DeleteEventButtonProps {
  eventId: string
  title: string
}

export function DeleteEventButton({ eventId, title }: DeleteEventButtonProps) {
  const [isPending, startTransition] = useTransition()

  const handleDelete = () => {
    if (!confirm(`Supprimer "${title}" ? Cette action est irréversible.`)) return

    startTransition(async () => {
      const result = await deleteEvent(eventId)
      if (result?.error) {
        toast.error(result.error)
      } else {
        toast.success("Événement supprimé")
      }
    })
  }

  return (
    <Button
      variant="destructive"
      size="sm"
      disabled={isPending}
      onClick={handleDelete}
      aria-label={`Supprimer ${title}`}
    >
      <TrashIcon className="size-3.5" />
    </Button>
  )
}
