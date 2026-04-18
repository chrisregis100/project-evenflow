import { createClient } from "@/lib/supabase/server"
import { NextResponse, type NextRequest } from "next/server"

interface VerifyTicketResult {
  ticket_status: "valid" | "used" | "cancelled"
  event_title: string
  event_date: string
  ticket_type_name: string
  checked_in_at: string | null
}

interface VerificationResponse {
  status: "valid" | "used" | "invalid" | "not_found"
  eventTitle?: string
  eventDate?: string
  ticketType?: string
  checkedInAt?: string
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params
  const supabase = await createClient()

  const { data, error } = await supabase.rpc("verify_ticket", {
    ticket_code: code,
  })

  if (error) {
    return NextResponse.json(
      { status: "not_found" } as VerificationResponse,
      { status: 404 }
    )
  }

  const result = data as VerifyTicketResult | null

  if (!result) {
    return NextResponse.json(
      { status: "not_found" } as VerificationResponse,
      { status: 404 }
    )
  }

  const response: VerificationResponse = {
    status:
      result.ticket_status === "valid"
        ? "valid"
        : result.ticket_status === "used"
          ? "used"
          : "invalid",
    eventTitle: result.event_title,
    eventDate: result.event_date,
    ticketType: result.ticket_type_name,
    checkedInAt: result.checked_in_at ?? undefined,
  }

  return NextResponse.json(response)
}
