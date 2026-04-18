"use client"

import { useTransition, useState, cloneElement, isValidElement } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { createTicketType, updateTicketType } from "@/lib/actions/ticket-types"
import type { TicketType } from "@/types/database"

const schema = z.object({
  name: z.string().min(1, "Le nom est requis"),
  description: z.string().optional(),
  price_xof: z.number().min(0, "Le prix ne peut pas être négatif"),
  quantity_total: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

interface TicketTypeFormProps {
  eventId: string
  ticketType?: TicketType
  trigger: React.ReactElement
}

export function TicketTypeForm({ eventId, ticketType, trigger }: TicketTypeFormProps) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()

  const isEditing = !!ticketType

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: ticketType?.name ?? "",
      description: ticketType?.description ?? "",
      price_xof: ticketType?.price_xof ?? 0,
      quantity_total:
        ticketType?.quantity_total != null ? String(ticketType.quantity_total) : "",
    },
  })

  const onSubmit = (data: FormValues) => {
    startTransition(async () => {
      const formData = new FormData()
      formData.append("name", data.name)
      formData.append("description", data.description ?? "")
      formData.append("price_xof", String(data.price_xof))
      formData.append("quantity_total", data.quantity_total ?? "")

      const result = isEditing
        ? await updateTicketType(ticketType.id, eventId, formData)
        : await createTicketType(eventId, formData)

      if (result?.error) {
        toast.error(result.error)
        return
      }

      toast.success(isEditing ? "Type de billet mis à jour" : "Type de billet créé")
      setOpen(false)
      if (!isEditing) reset()
      router.refresh()
    })
  }

  const handleOpenChange = (next: boolean) => {
    if (!isPending) {
      setOpen(next)
      if (!next && !isEditing) reset()
    }
  }

  const triggerWithHandler = isValidElement(trigger)
    ? cloneElement(trigger as React.ReactElement<React.HTMLAttributes<HTMLElement>>, {
        onClick: () => setOpen(true),
      })
    : trigger

  return (
    <>
      {triggerWithHandler}
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {isEditing ? "Modifier le type de billet" : "Ajouter un type de billet"}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-1">
            <div className="space-y-2">
              <Label htmlFor={`tt-name-${ticketType?.id ?? "new"}`}>Nom *</Label>
              <Input
                id={`tt-name-${ticketType?.id ?? "new"}`}
                {...register("name")}
                placeholder="Ex: VIP, Standard, Early Bird…"
              />
              {errors.name && (
                <p className="text-sm text-destructive">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor={`tt-desc-${ticketType?.id ?? "new"}`}>Description</Label>
              <Textarea
                id={`tt-desc-${ticketType?.id ?? "new"}`}
                {...register("description")}
                placeholder="Décrivez les avantages de ce billet…"
                rows={2}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor={`tt-price-${ticketType?.id ?? "new"}`}>Prix (FCFA)</Label>
                <Input
                  id={`tt-price-${ticketType?.id ?? "new"}`}
                  type="number"
                  min={0}
                  {...register("price_xof", { valueAsNumber: true })}
                  placeholder="0"
                />
                <p className="text-xs text-muted-foreground">0 = gratuit</p>
                {errors.price_xof && (
                  <p className="text-sm text-destructive">{errors.price_xof.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor={`tt-qty-${ticketType?.id ?? "new"}`}>Quantité</Label>
                <Input
                  id={`tt-qty-${ticketType?.id ?? "new"}`}
                  type="number"
                  min={1}
                  {...register("quantity_total")}
                  placeholder="Illimitée"
                />
                <p className="text-xs text-muted-foreground">Vide = illimitée</p>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <Button type="submit" disabled={isPending} className="flex-1">
                {isPending
                  ? "Enregistrement…"
                  : isEditing
                    ? "Mettre à jour"
                    : "Ajouter"}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={isPending}
                onClick={() => handleOpenChange(false)}
              >
                Annuler
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
