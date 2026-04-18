import { redirect } from "next/navigation"
import type { Metadata } from "next"
import { createClient } from "@/lib/supabase/server"
import { getOrganizerOrders } from "@/lib/queries/dashboard"
import { OrdersTable } from "@/components/dashboard/orders-table"

export const metadata: Metadata = {
  title: "Commandes — Eventflow",
}

export default async function CommandesPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const orders = await getOrganizerOrders(user.id)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Commandes
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {orders.length} commande{orders.length !== 1 ? "s" : ""} au total
        </p>
      </div>

      <OrdersTable orders={orders} />
    </div>
  )
}
