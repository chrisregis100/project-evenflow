"use client"

import { useActionState, Suspense } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { EnvelopeIcon, LockClosedIcon } from "@heroicons/react/24/outline"

import { signIn } from "@/lib/actions/auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

function MessageBanner() {
  const searchParams = useSearchParams()
  const message = searchParams.get("message")

  if (!message) return null

  const messages: Record<string, string> = {
    check_email:
      "Compte créé ! Vérifiez votre email pour activer votre compte.",
    pending_approval:
      "Demande envoyée ! Votre compte organisateur est en attente de validation.",
  }

  const text = messages[message] ?? message

  return (
    <div
      role="status"
      className="mb-4 rounded-lg border border-[#FBBF24]/30 bg-[#FBBF24]/10 px-4 py-3 text-sm text-[#FBBF24]"
    >
      {text}
    </div>
  )
}

function LoginForm() {
  const [state, action, pending] = useActionState(signIn, null)

  return (
    <Card className="border-white/10 bg-white/5 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-xl font-semibold text-white">
          Connexion
        </CardTitle>
        <CardDescription className="text-[#FEF3C7]/60">
          Accédez à votre espace Eventflow
        </CardDescription>
      </CardHeader>

      <CardContent>
        <Suspense>
          <MessageBanner />
        </Suspense>

        <form action={action} className="space-y-4">
          {state?.error && (
            <div
              role="alert"
              className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400"
            >
              {state.error}
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-[#FEF3C7]/80">
              Adresse email
            </Label>
            <div className="relative">
              <EnvelopeIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#FEF3C7]/40" />
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="vous@exemple.com"
                className="border-white/10 bg-white/5 pl-9 text-white placeholder:text-white/30 focus-visible:border-[#F97316]/60 focus-visible:ring-[#F97316]/20"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password" className="text-[#FEF3C7]/80">
              Mot de passe
            </Label>
            <div className="relative">
              <LockClosedIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#FEF3C7]/40" />
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                placeholder="••••••••"
                className="border-white/10 bg-white/5 pl-9 text-white placeholder:text-white/30 focus-visible:border-[#F97316]/60 focus-visible:ring-[#F97316]/20"
              />
            </div>
          </div>

          <Button
            type="submit"
            disabled={pending}
            size="lg"
            className="mt-2 w-full bg-[#F97316] font-semibold text-white shadow-lg shadow-[#F97316]/30 hover:bg-[#C2410C] disabled:opacity-60"
          >
            {pending ? "Connexion en cours…" : "Se connecter"}
          </Button>
        </form>
      </CardContent>

      <CardFooter className="flex flex-col gap-3 border-t border-white/10 bg-transparent px-6 py-4">
        <p className="text-center text-sm text-[#FEF3C7]/50">
          Pas encore de compte ?{" "}
          <Link
            href="/register"
            className="font-medium text-[#FBBF24] hover:text-[#F97316] hover:underline"
          >
            Créer un compte
          </Link>
        </p>
        <p className="text-center text-sm text-[#FEF3C7]/50">
          Vous êtes organisateur ?{" "}
          <Link
            href="/register/organisateur"
            className="font-medium text-[#FBBF24] hover:text-[#F97316] hover:underline"
          >
            Rejoignez-nous
          </Link>
        </p>
      </CardFooter>
    </Card>
  )
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  )
}
