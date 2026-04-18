"use client"

import { useTransition } from "react"
import { NoSymbolIcon } from "@heroicons/react/24/outline"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { suspendUser } from "@/lib/actions/admin"

interface SuspendUserButtonProps {
  userId: string
}

export function SuspendUserButton({ userId }: SuspendUserButtonProps) {
  const [isPending, startTransition] = useTransition()

  const handleSuspend = () => {
    startTransition(async () => {
      const result = await suspendUser(userId)
      if (result.error) {
        toast.error(result.error)
      } else {
        toast.success("Rôle utilisateur réinitialisé")
      }
    })
  }

  return (
    <Button
      size="sm"
      variant="ghost"
      onClick={handleSuspend}
      disabled={isPending}
      className="gap-1.5 text-muted-foreground hover:text-red-600"
      aria-label="Réinitialiser le rôle"
    >
      <NoSymbolIcon className="size-4" />
      <span className="sr-only sm:not-sr-only">
        {isPending ? "…" : "Réinitialiser"}
      </span>
    </Button>
  )
}
