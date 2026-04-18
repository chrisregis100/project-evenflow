"use client"

import { useActionState, useState } from "react"
import Link from "next/link"
import { z } from "zod"
import {
  EnvelopeIcon,
  LockClosedIcon,
  UserIcon,
} from "@heroicons/react/24/outline"

import { signUp } from "@/lib/actions/auth"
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

const registerSchema = z
  .object({
    full_name: z.string().min(2, "Le nom doit contenir au moins 2 caractères"),
    email: z.string().email("Adresse email invalide"),
    password: z
      .string()
      .min(8, "Le mot de passe doit contenir au moins 8 caractères"),
    confirm_password: z.string(),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: "Les mots de passe ne correspondent pas",
    path: ["confirm_password"],
  })

type FieldErrors = Partial<Record<keyof z.infer<typeof registerSchema>, string>>

export default function RegisterPage() {
  const [state, action, pending] = useActionState(signUp, null)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const raw = Object.fromEntries(formData)

    const result = registerSchema.safeParse(raw)
    if (!result.success) {
      const errors: FieldErrors = {}
      for (const issue of result.error.issues) {
        const key = issue.path[0] as keyof FieldErrors
        if (!errors[key]) errors[key] = issue.message
      }
      setFieldErrors(errors)
      return
    }

    setFieldErrors({})
    action(formData)
  }

  return (
    <Card className="border-white/10 bg-white/5 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-xl font-semibold text-white">
          Créer un compte
        </CardTitle>
        <CardDescription className="text-[#FEF3C7]/60">
          Rejoignez Eventflow et découvrez des événements
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {state?.error && (
            <div
              role="alert"
              className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400"
            >
              {state.error}
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="full_name" className="text-[#FEF3C7]/80">
              Nom complet
            </Label>
            <div className="relative">
              <UserIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#FEF3C7]/40" />
              <Input
                id="full_name"
                name="full_name"
                type="text"
                autoComplete="name"
                required
                placeholder="Kofi Mensah"
                aria-invalid={!!fieldErrors.full_name}
                className="border-white/10 bg-white/5 pl-9 text-white placeholder:text-white/30 focus-visible:border-[#F97316]/60 focus-visible:ring-[#F97316]/20"
              />
            </div>
            {fieldErrors.full_name && (
              <p className="text-xs text-red-400">{fieldErrors.full_name}</p>
            )}
          </div>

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
                aria-invalid={!!fieldErrors.email}
                className="border-white/10 bg-white/5 pl-9 text-white placeholder:text-white/30 focus-visible:border-[#F97316]/60 focus-visible:ring-[#F97316]/20"
              />
            </div>
            {fieldErrors.email && (
              <p className="text-xs text-red-400">{fieldErrors.email}</p>
            )}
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
                autoComplete="new-password"
                required
                placeholder="8 caractères minimum"
                aria-invalid={!!fieldErrors.password}
                className="border-white/10 bg-white/5 pl-9 text-white placeholder:text-white/30 focus-visible:border-[#F97316]/60 focus-visible:ring-[#F97316]/20"
              />
            </div>
            {fieldErrors.password && (
              <p className="text-xs text-red-400">{fieldErrors.password}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="confirm_password" className="text-[#FEF3C7]/80">
              Confirmer le mot de passe
            </Label>
            <div className="relative">
              <LockClosedIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#FEF3C7]/40" />
              <Input
                id="confirm_password"
                name="confirm_password"
                type="password"
                autoComplete="new-password"
                required
                placeholder="••••••••"
                aria-invalid={!!fieldErrors.confirm_password}
                className="border-white/10 bg-white/5 pl-9 text-white placeholder:text-white/30 focus-visible:border-[#F97316]/60 focus-visible:ring-[#F97316]/20"
              />
            </div>
            {fieldErrors.confirm_password && (
              <p className="text-xs text-red-400">
                {fieldErrors.confirm_password}
              </p>
            )}
          </div>

          <Button
            type="submit"
            disabled={pending}
            size="lg"
            className="mt-2 w-full bg-[#F97316] font-semibold text-white shadow-lg shadow-[#F97316]/30 hover:bg-[#C2410C] disabled:opacity-60"
          >
            {pending ? "Création en cours…" : "Créer mon compte"}
          </Button>
        </form>
      </CardContent>

      <CardFooter className="flex flex-col gap-3 border-t border-white/10 bg-transparent px-6 py-4">
        <p className="text-center text-sm text-[#FEF3C7]/50">
          Déjà un compte ?{" "}
          <Link
            href="/login"
            className="font-medium text-[#FBBF24] hover:text-[#F97316] hover:underline"
          >
            Se connecter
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
