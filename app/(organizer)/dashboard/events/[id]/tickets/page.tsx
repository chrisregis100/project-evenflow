import { redirect, notFound } from "next/navigation"
import Link from "next/link"
import type { Metadata } from "next"
import { ChevronLeftIcon, PlusIcon } from "@heroicons/react/24/outline"
import { createClient } from "@/lib/supabase/server"
import { getEventById } from "@/lib/queries/dashboard"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { TicketTypeForm } from "@/components/dashboard/ticket-type-form"
import { formatPrice } from "@/lib/utils/format"
import { DeleteTicketTypeButton } from "./_components/delete-ticket-type-button"
import { ReorderTicketTypeButton } from "./_components/reorder-ticket-type-button"

export const metadata: Metadata = {
  title: "Types de billets — Eventflow",
}

interface Props {
  params: Promise<{ id: string }>
}

export default async function EventTicketsPage({ params }: Props) {
  const { id } = await params

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const event = await getEventById(id, user.id)
  if (!event) notFound()

  const ticketTypes = event.ticket_types

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon-sm"
          render={<Link href="/dashboard/events" aria-label="Retour aux événements" />}
        >
          <ChevronLeftIcon className="size-4" />
        </Button>
        <div className="min-w-0 flex-1">
          <h1 className="font-heading text-2xl font-bold text-foreground">
            Types de billets
          </h1>
          <p className="mt-0.5 truncate text-sm text-muted-foreground">{event.title}</p>
        </div>
        <TicketTypeForm
          eventId={event.id}
          trigger={
            <Button className="flex items-center gap-1.5">
              <PlusIcon className="size-4" />
              Ajouter
            </Button>
          }
        />
      </div>

      {ticketTypes.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card py-16">
          <p className="font-medium text-foreground">Aucun type de billet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Créez des types de billets pour cet événement
          </p>
          <TicketTypeForm
            eventId={event.id}
            trigger={
              <Button className="mt-4 flex items-center gap-1.5">
                <PlusIcon className="size-4" />
                Ajouter un type de billet
              </Button>
            }
          />
        </div>
      ) : (
        <div className="rounded-xl border border-border bg-card">
          <div className="divide-y divide-border">
            {ticketTypes.map((tt, index) => (
              <div key={tt.id} className="flex items-center justify-between gap-4 p-4">
                <div className="flex items-center gap-3">
                  <div className="flex flex-col gap-0.5">
                    <ReorderTicketTypeButton
                      ticketTypeId={tt.id}
                      eventId={event.id}
                      direction="up"
                      disabled={index === 0}
                    />
                    <ReorderTicketTypeButton
                      ticketTypeId={tt.id}
                      eventId={event.id}
                      direction="down"
                      disabled={index === ticketTypes.length - 1}
                    />
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-foreground">{tt.name}</p>
                      {tt.price_xof === 0 && <Badge variant="outline">Gratuit</Badge>}
                    </div>
                    {tt.description && (
                      <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                        {tt.description}
                      </p>
                    )}
                    <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">
                        {formatPrice(tt.price_xof)}
                      </span>
                      <span>
                        {tt.quantity_sold} vendu{tt.quantity_sold !== 1 ? "s" : ""}
                        {tt.quantity_total != null && ` / ${tt.quantity_total}`}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <TicketTypeForm
                    eventId={event.id}
                    ticketType={tt}
                    trigger={<Button variant="outline" size="sm">Modifier</Button>}
                  />
                  <DeleteTicketTypeButton
                    ticketTypeId={tt.id}
                    eventId={event.id}
                    name={tt.name}
                    hasSales={tt.quantity_sold > 0}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
