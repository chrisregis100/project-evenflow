import type { Metadata } from "next"
import Link from "next/link"
import { VerifyResult } from "@/components/public/verify-result"
import { ArrowLeftIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline"

interface Props {
  params: Promise<{ code: string }>
}

interface VerificationResult {
  status: "valid" | "used" | "invalid" | "not_found"
  eventTitle?: string
  eventDate?: string
  ticketType?: string
  checkedInAt?: string
}

async function verifyTicket(code: string): Promise<VerificationResult> {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/tickets/${encodeURIComponent(code)}`,
      { cache: "no-store" }
    )

    if (!response.ok) {
      if (response.status === 404) {
        return { status: "not_found" }
      }
      throw new Error("Failed to verify ticket")
    }

    return await response.json()
  } catch {
    return { status: "not_found" }
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { code } = await params
  return {
    title: `Vérification du ticket ${code}`,
    description: `Vérifier l'authenticité du ticket ${code} sur BililiTicket`,
  }
}

export default async function VerifyTicketPage({ params }: Props) {
  const { code } = await params
  const result = await verifyTicket(code)

  return (
    <div className="min-h-screen bg-linear-to-br from-[#FEF3C7] via-[#FFF7ED] to-[#FDE68A]">
      <div className="container mx-auto px-4 py-8 md:py-16">
        <div className="max-w-lg mx-auto">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[#C2410C] hover:text-[#F97316] transition-colors mb-8 group"
          >
            <ArrowLeftIcon className="h-5 w-5 group-hover:-translate-x-1 transition-transform" />
            <span className="font-medium">Retour à l&apos;accueil</span>
          </Link>

          <VerifyResult result={result} code={code} />

          <div className="mt-8 bg-white rounded-2xl shadow-lg border border-[#FDE68A] p-6">
            <h3 className="font-(--font-sora) text-lg text-[#0B0B0F] mb-4 text-center">
              Vérifier un autre ticket
            </h3>

            <form action="/verify" method="GET" className="flex gap-3">
              <div className="relative flex-1">
                <input
                  type="text"
                  name="code"
                  placeholder="Entrer un code ticket..."
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#FDE68A] bg-[#FEF3C7]/30 text-[#0B0B0F] placeholder:text-[#0B0B0F]/40 focus:outline-none focus:ring-2 focus:ring-[#F97316] focus:border-transparent transition-all"
                  autoComplete="off"
                />
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-[#C2410C]" />
              </div>
              <button
                type="submit"
                className="px-6 py-3 bg-[#F97316] hover:bg-[#C2410C] text-white font-semibold rounded-xl transition-colors shadow-lg shadow-orange-500/25 flex items-center gap-2"
              >
                Vérifier
              </button>
            </form>
          </div>

          <p className="text-center text-sm text-[#0B0B0F]/50 mt-6">
            Cette page permet de vérifier l&apos;authenticité d&apos;un ticket BililiTicket
          </p>
        </div>
      </div>
    </div>
  )
}
