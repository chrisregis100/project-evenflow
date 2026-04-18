import type { ReactNode } from "react"

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-12">
      {/* Dark background */}
      <div className="absolute inset-0 bg-[#0B0B0F]" />

      {/* Ambient glow blobs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-[#F97316]/20 blur-[120px]" />
        <div className="absolute -bottom-20 -right-40 h-[400px] w-[400px] rounded-full bg-[#FBBF24]/15 blur-[100px]" />
        <div className="absolute left-1/2 top-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#C2410C]/10 blur-[80px]" />
      </div>

      {/* Subtle pattern overlay */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, #F97316 1px, transparent 0)`,
          backgroundSize: "32px 32px",
        }}
      />

      {/* Content */}
      <div className="relative z-10 w-full max-w-md">
        {/* Logo */}
        <div className="mb-8 flex flex-col items-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br from-[#F97316] to-[#C2410C] shadow-lg shadow-[#F97316]/30">
            <span className="font-heading text-2xl font-bold text-white">
              E
            </span>
          </div>
          <div className="text-center">
            <h1 className="font-heading text-3xl font-bold text-white">
              Eventflow
            </h1>
            <p className="mt-1 text-sm text-[#FEF3C7]/50">
              La billetterie de l&apos;Afrique
            </p>
          </div>
        </div>

        {children}
      </div>
    </div>
  )
}
