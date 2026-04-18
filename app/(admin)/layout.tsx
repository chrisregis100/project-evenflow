import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { AdminSidebar } from "@/components/admin/admin-sidebar"

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect("/login")

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, full_name")
    .eq("id", user.id)
    .single()

  if (profile?.role !== "admin") redirect("/")

  const admin = createAdminClient()
  const { count: pendingCount } = await admin
    .from("profiles")
    .select("*", { count: "exact", head: true })
    .eq("organizer_status", "pending")

  return (
    <div className="flex min-h-screen">
      <AdminSidebar
        fullName={profile?.full_name ?? null}
        pendingCount={pendingCount ?? 0}
      />
      <main className="flex-1 overflow-auto pt-14 lg:ml-64 lg:pt-0">
        <div className="mx-auto max-w-7xl px-6 py-8">{children}</div>
      </main>
    </div>
  )
}
