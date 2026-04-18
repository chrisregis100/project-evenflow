"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  ChartBarIcon,
  UserGroupIcon,
  UsersIcon,
  CalendarDaysIcon,
  ShoppingBagIcon,
  ShieldCheckIcon,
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

const ACCENT = "#C05C44"

interface NavItem {
  label: string
  href: string
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>
  exact: boolean
  badge?: number
}

interface AdminSidebarProps {
  fullName: string | null
  pendingCount: number
}

function NavLinks({
  pathname,
  pendingCount,
  onItemClick,
}: {
  pathname: string
  pendingCount: number
  onItemClick?: () => void
}) {
  const navItems: NavItem[] = [
    {
      label: "Vue d'ensemble",
      href: "/admin",
      icon: ChartBarIcon,
      exact: true,
    },
    {
      label: "Organisateurs",
      href: "/admin/organisateurs",
      icon: UserGroupIcon,
      exact: false,
      badge: pendingCount > 0 ? pendingCount : undefined,
    },
    {
      label: "Utilisateurs",
      href: "/admin/utilisateurs",
      icon: UsersIcon,
      exact: false,
    },
    {
      label: "Événements",
      href: "/admin/evenements",
      icon: CalendarDaysIcon,
      exact: false,
    },
    {
      label: "Commandes",
      href: "/admin/commandes",
      icon: ShoppingBagIcon,
      exact: false,
    },
  ]

  return (
    <nav className="flex-1 space-y-1 p-3">
      {navItems.map(({ label, href, icon: Icon, exact, badge }) => {
        const isActive = exact ? pathname === href : pathname.startsWith(href)
        return (
          <Link
            key={href}
            href={href}
            onClick={onItemClick}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
              isActive
                ? "text-white"
                : "text-white/70 hover:bg-white/10 hover:text-white"
            )}
            style={isActive ? { backgroundColor: ACCENT } : undefined}
          >
            <Icon className="size-5 shrink-0" />
            <span className="flex-1">{label}</span>
            {badge !== undefined && (
              <span className="flex size-5 items-center justify-center rounded-full bg-white/20 text-xs font-bold text-white">
                {badge > 99 ? "99+" : badge}
              </span>
            )}
          </Link>
        )
      })}
    </nav>
  )
}

function SidebarContent({
  fullName,
  pendingCount,
  pathname,
  onItemClick,
}: AdminSidebarProps & { pathname: string; onItemClick?: () => void }) {
  return (
    <div className="flex h-full flex-col bg-[#1a1a2e]">
      <div className="flex h-16 items-center gap-2.5 border-b border-white/10 px-5">
        <div
          className="flex size-8 items-center justify-center rounded-lg"
          style={{ backgroundColor: ACCENT }}
        >
          <ShieldCheckIcon className="size-5 text-white" />
        </div>
        <div className="flex flex-col leading-tight">
          <span className="font-heading text-sm font-bold text-white">
            Eventflow
          </span>
          <span className="text-xs font-medium" style={{ color: ACCENT }}>
            Admin
          </span>
        </div>
      </div>

      <NavLinks
        pathname={pathname}
        pendingCount={pendingCount}
        onItemClick={onItemClick}
      />

      <div className="border-t border-white/10 p-3">
        <div className="mb-2 rounded-lg px-3 py-2">
          <p className="text-sm font-medium text-white">
            {fullName ?? "Administrateur"}
          </p>
          <p className="mt-0.5 text-xs text-white/50">Accès administrateur</p>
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

export function AdminSidebar({ fullName, pendingCount }: AdminSidebarProps) {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:flex lg:flex-col">
        <SidebarContent
          fullName={fullName}
          pendingCount={pendingCount}
          pathname={pathname}
        />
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
              <SheetTitle>Navigation Admin</SheetTitle>
            </SheetHeader>
            <SidebarContent
              fullName={fullName}
              pendingCount={pendingCount}
              pathname={pathname}
              onItemClick={() => setMobileOpen(false)}
            />
          </SheetContent>
        </Sheet>

        <div className="ml-3 flex items-center gap-2">
          <div
            className="flex size-7 items-center justify-center rounded-md"
            style={{ backgroundColor: ACCENT }}
          >
            <ShieldCheckIcon className="size-4 text-white" />
          </div>
          <span className="font-heading text-base font-bold text-[#1a1a2e]">
            Eventflow Admin
          </span>
        </div>
      </div>
    </>
  )
}
