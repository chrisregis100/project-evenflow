"use client"

import { useTransition } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { toggleEventStatus } from "@/lib/actions/events"
import type { EventStatus } from "@/types/database"

interface EventStatusToggleProps {
  eventId: string
  currentStatus: EventStatus
}

export function EventStatusToggle({ eventId, currentStatus }: EventStatusToggleProps) {
  const [isPending, startTransition] = useTransition()

  const handleToggle = () => {
    const newStatus: EventStatus =
      currentStatus === "published" ? "draft" : "published"

    startTransition(async () => {
      const result = await toggleEventStatus(eventId, newStatus)
      if (result?.error) {
        toast.error(result.error)
      } else {
        toast.success(
          newStatus === "published" ? "Événement publié" : "Événement passé en brouillon"
        )
      }
    })
  }

  if (currentStatus === "cancelled") return null

  return (
    <Button
      variant="outline"
      size="sm"
      disabled={isPending}
      onClick={handleToggle}
    >
      {isPending
        ? "…"
        : currentStatus === "published"
          ? "Dépublier"
          : "Publier"}
    </Button>
  )
}
