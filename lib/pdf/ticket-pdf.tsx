import React from "react"
import { Document, Page, View, Text, Image, StyleSheet, renderToBuffer } from "@react-pdf/renderer"

export interface TicketWithDetails {
  code: string
  ticketTypeName: string
  priceXof: number
  eventTitle: string
  eventDate: string
  eventLocation: string | null
  verifyUrl: string
  qrDataUrl: string
}

const styles = StyleSheet.create({
  page: {
    backgroundColor: "#FFFFFF",
    paddingTop: 0,
    paddingBottom: 60,
    paddingHorizontal: 40,
    fontFamily: "Helvetica",
  },
  accentBar: {
    height: 6,
    backgroundColor: "#F97316",
    marginBottom: 28,
    marginHorizontal: -40,
  },
  brand: {
    fontSize: 18,
    fontFamily: "Helvetica-Bold",
    color: "#0B0B0F",
    letterSpacing: 0.5,
    marginBottom: 20,
  },
  eventTitle: {
    fontSize: 22,
    fontFamily: "Helvetica-Bold",
    color: "#0B0B0F",
    marginBottom: 14,
    lineHeight: 1.3,
  },
  infoRow: {
    flexDirection: "row",
    marginBottom: 6,
  },
  infoLabel: {
    fontSize: 10,
    color: "#6B7280",
    width: 60,
    fontFamily: "Helvetica",
  },
  infoValue: {
    fontSize: 10,
    color: "#0B0B0F",
    flex: 1,
    fontFamily: "Helvetica",
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
    marginVertical: 18,
  },
  ticketTypeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#FFF7ED",
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  ticketTypeName: {
    fontSize: 13,
    fontFamily: "Helvetica-Bold",
    color: "#0B0B0F",
  },
  ticketPrice: {
    fontSize: 13,
    fontFamily: "Helvetica-Bold",
    color: "#F97316",
  },
  codeContainer: {
    backgroundColor: "#0B0B0F",
    borderRadius: 8,
    paddingVertical: 18,
    paddingHorizontal: 20,
    marginBottom: 20,
    alignItems: "center",
  },
  codeLabel: {
    fontSize: 9,
    color: "#9CA3AF",
    fontFamily: "Helvetica",
    marginBottom: 8,
    letterSpacing: 2,
  },
  codeText: {
    fontSize: 26,
    fontFamily: "Helvetica-Bold",
    color: "#FFFFFF",
    letterSpacing: 5,
  },
  qrContainer: {
    alignItems: "center",
    marginBottom: 20,
  },
  qrImage: {
    width: 110,
    height: 110,
  },
  footer: {
    position: "absolute",
    bottom: 24,
    left: 40,
    right: 40,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    paddingTop: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  footerLeft: {
    fontSize: 9,
    color: "#6B7280",
    fontFamily: "Helvetica",
  },
  footerRight: {
    fontSize: 9,
    color: "#F97316",
    fontFamily: "Helvetica",
  },
})

function formatEventDate(dateStr: string): string {
  try {
    return new Intl.DateTimeFormat("fr-FR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(dateStr))
  } catch {
    return dateStr
  }
}

function TicketPage({ ticket }: { ticket: TicketWithDetails }) {
  const price =
    ticket.priceXof === 0
      ? "Gratuit"
      : new Intl.NumberFormat("fr-FR").format(ticket.priceXof) + " FCFA"

  return (
    <Page size="A5" style={styles.page}>
      <View style={styles.accentBar} />

      <Text style={styles.brand}>Eventflow</Text>

      <Text style={styles.eventTitle}>{ticket.eventTitle}</Text>

      <View style={styles.infoRow}>
        <Text style={styles.infoLabel}>Date</Text>
        <Text style={styles.infoValue}>{formatEventDate(ticket.eventDate)}</Text>
      </View>

      {ticket.eventLocation ? (
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Lieu</Text>
          <Text style={styles.infoValue}>{ticket.eventLocation}</Text>
        </View>
      ) : null}

      <View style={styles.divider} />

      <View style={styles.ticketTypeRow}>
        <Text style={styles.ticketTypeName}>{ticket.ticketTypeName}</Text>
        <Text style={styles.ticketPrice}>{price}</Text>
      </View>

      <View style={styles.codeContainer}>
        <Text style={styles.codeLabel}>CODE TICKET</Text>
        <Text style={styles.codeText}>{ticket.code}</Text>
      </View>

      <View style={styles.qrContainer}>
        <Image src={ticket.qrDataUrl} style={styles.qrImage} />
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerLeft}>Présentez ce ticket à l&apos;entrée</Text>
        <Text style={styles.footerRight}>{ticket.verifyUrl}</Text>
      </View>
    </Page>
  )
}

function TicketDocument({ tickets }: { tickets: TicketWithDetails[] }) {
  return (
    <Document>
      {tickets.map((ticket) => (
        <TicketPage key={ticket.code} ticket={ticket} />
      ))}
    </Document>
  )
}

export async function generateTicketPdf(tickets: TicketWithDetails[]): Promise<Buffer> {
  return renderToBuffer(<TicketDocument tickets={tickets} />)
}
