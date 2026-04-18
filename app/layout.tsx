import type { Metadata } from "next"
import { Inter, Sora } from "next/font/google"
import { Toaster } from "@/components/ui/sonner"
import "./globals.css"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
})

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-sora",
  display: "swap",
})

export const metadata: Metadata = {
  title: {
    default: "Eventflow",
    template: "%s | Eventflow",
  },
  description: "La plateforme de billetterie événementielle pour l'Afrique",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr" className={`${inter.variable} ${sora.variable}`}>
      <body className="font-(--font-inter) antialiased">
        {children}
        <Toaster richColors position="top-right" />
      </body>
    </html>
  )
}
