"use client"

import { useTransition } from "react"
import { XCircleIcon } from "@heroicons/react/24/outline"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { adminCancelOrder } from "@/lib/actions/admin"

interface CancelOrderButtonProps {
  orderId: string
}

export function CancelOrderButton({ orderId }: CancelOrderButtonProps) {
  const [isPending, startTransition] = useTransition()

  const handleCancel = () => {
    if (!confirm("Annuler cette commande ?")) return

    startTransition(async () => {
      const result = await adminCancelOrder(orderId)
      if (result.error) {
        toast.error(result.error)
      } else {
        toast.success("Commande annulée")
      }
    })
  }

  return (
    <Button
      size="sm"
      variant="ghost"
      onClick={handleCancel}
      disabled={isPending}
      className="gap-1.5 text-muted-foreground hover:text-red-600"
      aria-label="Annuler la commande"
    >
      <XCircleIcon className="size-4" />
      <span className="sr-only sm:not-sr-only">
        {isPending ? "…" : "Annuler"}
      </span>
    </Button>
  )
}
