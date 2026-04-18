"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  HomeIcon,
  CalendarDaysIcon,
  ShoppingBagIcon,
  QrCodeIcon,
  TicketIcon,
  Bars3Icon,
  ArrowRightStartOnRectangleIcon,
} from "@heroicons/react/24/outline"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { signOut } from "@/lib/actions/auth"

const NAV_ITEMS = [
  { label: "Tableau de bord", href: "/dashboard", icon: HomeIcon, exact: true },
  { label: "Événements", href: "/dashboard/events", icon: CalendarDaysIcon, exact: false },
  { label: "Commandes", href: "/dashboard/commandes", icon: ShoppingBagIcon, exact: false },
  { label: "Scanner", href: "/dashboard/scanner", icon: QrCodeIcon, exact: false },
] as const

interface SidebarProps {
  fullName: string | null
  orgName: string | null
}

function NavLinks({
  pathname,
  onItemClick,
}: {
  pathname: string
  onItemClick?: () => void
}) {
  return (
    <nav className="flex-1 space-y-1 p-3">
      {NAV_ITEMS.map(({ label, href, icon: Icon, exact }) => {
        const isActive = exact ? pathname === href : pathname.startsWith(href)
        return (
          <Link
            key={href}
            href={href}
            onClick={onItemClick}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
              isActive
                ? "bg-[#F97316] text-white"
                : "text-white/70 hover:bg-white/10 hover:text-white"
            )}
          >
            <Icon className="size-5 shrink-0" />
            {label}
          </Link>
        )
      })}
    </nav>
  )
}

function SidebarContent({
  fullName,
  orgName,
  pathname,
  onItemClick,
}: SidebarProps & { pathname: string; onItemClick?: () => void }) {
  return (
    <div className="flex h-full flex-col bg-[#1a1a2e]">
      <div className="flex h-16 items-center gap-2.5 border-b border-white/10 px-5">
        <div className="flex size-8 items-center justify-center rounded-lg bg-[#F97316]">
          <TicketIcon className="size-5 text-white" />
        </div>
        <span className="font-heading text-lg font-bold text-white">Eventflow</span>
      </div>

      <NavLinks pathname={pathname} onItemClick={onItemClick} />

      <div className="border-t border-white/10 p-3">
        <div className="mb-2 rounded-lg px-3 py-2">
          <p className="text-sm font-medium text-white">{fullName ?? "Organisateur"}</p>
          {orgName && <p className="mt-0.5 text-xs text-white/50">{orgName}</p>}
        </div>
        <form action={signOut}>
          <Button
            type="submit"
            variant="ghost"
            size="sm"
            className="w-full justify-start gap-2 text-white/70 hover:bg-white/10 hover:text-white"
          >
            <ArrowRightStartOnRectangleIcon className="size-4" />
            Se déconnecter
          </Button>
        </form>
      </div>
    </div>
  )
}

export function Sidebar({ fullName, orgName }: SidebarProps) {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:flex lg:flex-col">
        <SidebarContent fullName={fullName} orgName={orgName} pathname={pathname} />
      </aside>

      <div className="fixed inset-x-0 top-0 z-40 flex h-14 items-center border-b bg-white px-4 lg:hidden">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Ouvrir le menu"
          onClick={() => setMobileOpen(true)}
        >
          <Bars3Icon className="size-5" />
        </Button>

        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetContent
            side="left"
            className="w-64 border-0 bg-[#1a1a2e] p-0"
            showCloseButton={false}
          >
            <SheetHeader className="sr-only">
              <SheetTitle>Navigation</SheetTitle>
            </SheetHeader>
            <SidebarContent
              fullName={fullName}
              orgName={orgName}
              pathname={pathname}
              onItemClick={() => setMobileOpen(false)}
            />
          </SheetContent>
        </Sheet>

        <div className="ml-3 flex items-center gap-2">
          <div className="flex size-7 items-center justify-center rounded-md bg-[#F97316]">
            <TicketIcon className="size-4 text-white" />
          </div>
          <span className="font-heading text-base font-bold text-[#1a1a2e]">Eventflow</span>
        </div>
      </div>
    </>
  )
}
