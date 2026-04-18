"use client"

import { useTransition } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { ArrowUpIcon, ArrowDownIcon } from "@heroicons/react/24/outline"
import { Button } from "@/components/ui/button"
import { reorderTicketType } from "@/lib/actions/ticket-types"

interface ReorderTicketTypeButtonProps {
  ticketTypeId: string
  eventId: string
  direction: "up" | "down"
  disabled?: boolean
}

export function ReorderTicketTypeButton({
  ticketTypeId,
  eventId,
  direction,
  disabled,
}: ReorderTicketTypeButtonProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  const handleReorder = () => {
    startTransition(async () => {
      const result = await reorderTicketType(ticketTypeId, eventId, direction)
      if (result?.error) {
        toast.error(result.error)
      } else {
        router.refresh()
      }
    })
  }

  return (
    <Button
      variant="ghost"
      size="icon-xs"
      disabled={disabled || isPending}
      onClick={handleReorder}
      aria-label={direction === "up" ? "Monter" : "Descendre"}
    >
      {direction === "up" ? (
        <ArrowUpIcon className="size-3" />
      ) : (
        <ArrowDownIcon className="size-3" />
      )}
    </Button>
  )
}
