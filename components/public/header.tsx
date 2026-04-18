"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { TicketIcon, Bars3Icon } from "@heroicons/react/24/outline"
import { Button } from "@/components/ui/button"
import { CartButton } from "@/components/public/cart-button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { createClient } from "@/lib/supabase/client"
import type { User } from "@supabase/supabase-js"
import type { Profile } from "@/types/database"
import { cn } from "@/lib/utils"

const navLinks = [
  { href: "/#events", label: "Événements" },
  { href: "/comment-ca-marche", label: "Comment ça marche" },
]

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const pathname = usePathname()

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10)
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  useEffect(() => {
    const supabase = createClient()

    const fetchUser = async () => {
      const { data: { user: currentUser } } = await supabase.auth.getUser()
      setUser(currentUser)

      if (currentUser) {
        const { data: profileData } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", currentUser.id)
          .single()
        setProfile(profileData)
      }
    }

    fetchUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        setUser(session?.user ?? null)
        if (session?.user) {
          const { data: profileData } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", session.user.id)
            .single()
          setProfile(profileData)
        } else {
          setProfile(null)
        }
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  const dashboardHref = profile?.role === "organizer" || profile?.role === "admin"
    ? "/dashboard"
    : "/mon-compte"

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-all duration-300",
        isScrolled
          ? "bg-white/95 shadow-sm backdrop-blur-md border-b border-orange-100"
          : "bg-white/80 backdrop-blur-sm"
      )}
    >
      <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
        <Link
          href="/"
          className="flex items-center gap-2 group"
          aria-label="Eventflow - Accueil"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F97316] text-white shadow-md group-hover:bg-[#C2410C] transition-colors">
            <TicketIcon className="size-5" />
          </div>
          <span
            className="text-xl font-bold tracking-tight text-[#0B0B0F]"
            style={{ fontFamily: "var(--font-sora)" }}
          >
            Event<span className="text-[#F97316]">flow</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-6" aria-label="Navigation principale">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "text-sm font-medium transition-colors hover:text-[#F97316]",
                pathname === link.href ? "text-[#F97316]" : "text-[#0B0B0F]/70"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-2">
          <CartButton />
          {user ? (
            <>
              <span className="text-sm text-muted-foreground">
                {profile?.full_name ?? user.email?.split("@")[0]}
              </span>
              <Button size="sm" render={<Link href={dashboardHref} />}>
                Mon compte
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" size="sm" render={<Link href="/auth/login" />}>
                Connexion
              </Button>
              <Button
                size="sm"
                className="bg-[#F97316] hover:bg-[#C2410C] text-white border-transparent"
                render={<Link href="/auth/register" />}
              >
                Inscription
              </Button>
            </>
          )}
        </div>

        <div className="flex md:hidden items-center gap-1">
          <CartButton />
        <Sheet>
          <SheetTrigger
            className="inline-flex items-center justify-center rounded-lg p-2 text-[#0B0B0F] hover:bg-orange-50 transition-colors"
            aria-label="Ouvrir le menu"
          >
            <Bars3Icon className="size-6" />
          </SheetTrigger>
          <SheetContent side="right" className="w-72">
            <SheetHeader className="pb-4 border-b border-orange-100">
              <SheetTitle className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F97316] text-white">
                  <TicketIcon className="size-4" />
                </div>
                <span style={{ fontFamily: "var(--font-sora)" }}>
                  Event<span className="text-[#F97316]">flow</span>
                </span>
              </SheetTitle>
            </SheetHeader>

            <nav className="flex flex-col gap-1 py-4" aria-label="Navigation mobile">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="flex items-center rounded-lg px-3 py-2.5 text-sm font-medium text-[#0B0B0F]/80 hover:bg-orange-50 hover:text-[#F97316] transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="flex flex-col gap-2 pt-4 border-t border-orange-100">
              {user ? (
                <>
                  <p className="px-3 text-sm text-muted-foreground">
                    {profile?.full_name ?? user.email}
                  </p>
                  <Button className="w-full" render={<Link href={dashboardHref} />}>
                    Mon compte
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="outline" className="w-full" render={<Link href="/auth/login" />}>
                    Connexion
                  </Button>
                  <Button
                    className="w-full bg-[#F97316] hover:bg-[#C2410C] text-white border-transparent"
                    render={<Link href="/auth/register" />}
                  >
                    Inscription
                  </Button>
                </>
              )}
            </div>
          </SheetContent>
        </Sheet>
        </div>
      </div>
    </header>
  )
}
