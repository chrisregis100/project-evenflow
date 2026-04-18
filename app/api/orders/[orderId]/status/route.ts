import { NextResponse, type NextRequest } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"

interface Props {
  params: Promise<{ orderId: string }>
}

export async function GET(_request: NextRequest, { params }: Props) {
  const { orderId } = await params
  const supabase = createAdminClient()

  const { data: order, error } = await supabase
    .from("orders")
    .select("id, status")
    .eq("id", orderId)
    .single()

  if (error || !order) return NextResponse.json({ error: "Not found" }, { status: 404 })

  if (order.status !== "paid") {
    return NextResponse.json({ status: order.status })
  }

  const { data: tickets } = await supabase
    .from("tickets")
    .select("id, code, ticket_type_id")
    .eq("order_id", orderId)

  return NextResponse.json({ status: order.status, tickets: tickets ?? [] })
}
