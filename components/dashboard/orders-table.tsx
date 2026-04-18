"use client"

import { useState } from "react"
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/outline"
import {
  Table,
  TableHeader,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { formatPrice, formatDate } from "@/lib/utils/format"
import type { OrderWithEvent } from "@/lib/queries/dashboard"
import type { OrderStatus } from "@/types/database"

const STATUS_CONFIG: Record<OrderStatus, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  pending: { label: "En attente", variant: "outline" },
  paid: { label: "Payé", variant: "default" },
  failed: { label: "Échoué", variant: "destructive" },
  cancelled: { label: "Annulé", variant: "secondary" },
}

const PAGE_SIZE = 10

interface OrdersTableProps {
  orders: OrderWithEvent[]
}

export function OrdersTable({ orders }: OrdersTableProps) {
  const [page, setPage] = useState(1)
  const totalPages = Math.max(1, Math.ceil(orders.length / PAGE_SIZE))
  const start = (page - 1) * PAGE_SIZE
  const pageOrders = orders.slice(start, start + PAGE_SIZE)

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Client</TableHead>
              <TableHead>Événement</TableHead>
              <TableHead>Billets</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead>Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pageOrders.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                  Aucune commande pour le moment
                </TableCell>
              </TableRow>
            ) : (
              pageOrders.map((order) => {
                const status = STATUS_CONFIG[order.status]
                return (
                  <TableRow key={order.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium text-foreground">{order.customer_name}</p>
                        <p className="text-xs text-muted-foreground">{order.customer_email}</p>
                      </div>
                    </TableCell>
                    <TableCell className="max-w-[180px]">
                      <p className="truncate text-sm">{order.event_title}</p>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm font-medium">{order.items_count}</span>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm font-medium">{formatPrice(order.total_xof)}</span>
                    </TableCell>
                    <TableCell>
                      <Badge variant={status.variant}>{status.label}</Badge>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-muted-foreground">
                        {formatDate(order.created_at)}
                      </span>
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between px-1">
          <p className="text-sm text-muted-foreground">
            Page {page} sur {totalPages} — {orders.length} commande
            {orders.length !== 1 ? "s" : ""}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
              aria-label="Page précédente"
            >
              <ChevronLeftIcon className="size-4" />
              Précédent
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page === totalPages}
              onClick={() => setPage((p) => p + 1)}
              aria-label="Page suivante"
            >
              Suivant
              <ChevronRightIcon className="size-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
