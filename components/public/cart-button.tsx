"use client"

import { useSyncExternalStore } from "react"
import Link from "next/link"
import { ShoppingCartIcon } from "@heroicons/react/24/outline"
import { useCartStore } from "@/lib/stores/cart-store"

export function CartButton() {
  const getItemCount = useCartStore((s) => s.getItemCount)
  const hydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  )

  const count = hydrated ? getItemCount() : 0

  return (
    <Link
      href="/panier"
      className="relative inline-flex items-center justify-center rounded-lg p-2 text-[#0B0B0F]/70 transition-colors hover:bg-orange-50 hover:text-[#F97316] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] focus-visible:ring-offset-2"
      aria-label={`Panier${count > 0 ? ` — ${count} article${count > 1 ? "s" : ""}` : ""}`}
    >
      <ShoppingCartIcon className="size-5" aria-hidden="true" />
      {hydrated && count > 0 && (
        <span
          className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#F97316] px-1 text-[10px] font-bold leading-none text-white"
          aria-hidden="true"
        >
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  )
}
