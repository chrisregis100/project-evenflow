import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Sidebar } from "@/components/dashboard/sidebar"

export default async function OrganizerLayout({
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
    .select("full_name, org_name, role")
    .eq("id", user.id)
    .single()

  if (!profile || profile.role !== "organizer") redirect("/")

  return (
    <div className="min-h-screen bg-muted/30">
      <Sidebar fullName={profile.full_name} orgName={profile.org_name} />

      <div className="lg:pl-64">
        <div className="pt-14 lg:pt-0">
          <main className="min-h-screen p-6 lg:p-8">{children}</main>
        </div>
      </div>
    </div>
  )
}
