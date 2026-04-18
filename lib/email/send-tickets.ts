import { Resend } from "resend"
import { renderTicketEmailHtml } from "./ticket-email-template"

interface TicketSummary {
  code: string
  ticketTypeName: string
}

interface SendTicketEmailParams {
  customerEmail: string
  customerName: string
  eventTitle: string
  tickets: TicketSummary[]
  pdfBuffer: Buffer
  verifyUrl: string
}

interface SendResult {
  success: boolean
  error?: string
}

export async function sendTicketEmail({
  customerEmail,
  customerName,
  eventTitle,
  tickets,
  pdfBuffer,
  verifyUrl,
}: SendTicketEmailParams): Promise<SendResult> {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) {
    console.error("RESEND_API_KEY is not set")
    return { success: false, error: "RESEND_API_KEY not configured" }
  }

  const resend = new Resend(apiKey)

  const html = renderTicketEmailHtml({ customerName, eventTitle, tickets, verifyUrl })

  const safeTitle = eventTitle.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "")
  const filename = `tickets-${safeTitle || "eventflow"}.pdf`

  try {
    await resend.emails.send({
      from: "Eventflow <tickets@eventflow.app>",
      to: customerEmail,
      subject: `Vos tickets pour ${eventTitle}`,
      html,
      attachments: [
        {
          filename,
          content: pdfBuffer,
        },
      ],
    })
    return { success: true }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    }
  }
}
