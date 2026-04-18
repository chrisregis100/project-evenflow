"use client"

import { useActionState, useState } from "react"
import Link from "next/link"
import { z } from "zod"
import {
  BuildingOffice2Icon,
  EnvelopeIcon,
  LockClosedIcon,
  PhoneIcon,
  UserIcon,
  InformationCircleIcon,
} from "@heroicons/react/24/outline"

import { signUpOrganizer } from "@/lib/actions/auth"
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

const organizerSchema = z
  .object({
    full_name: z.string().min(2, "Le nom doit contenir au moins 2 caractères"),
    org_name: z
      .string()
      .min(2, "Le nom de l'organisation doit contenir au moins 2 caractères"),
    phone: z
      .string()
      .min(8, "Numéro de téléphone invalide")
      .regex(/^\+?[\d\s\-()]+$/, "Format de téléphone invalide"),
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

type FieldErrors = Partial<
  Record<keyof z.infer<typeof organizerSchema>, string>
>

export default function RegisterOrganisateurPage() {
  const [state, action, pending] = useActionState(signUpOrganizer, null)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const raw = Object.fromEntries(formData)

    const result = organizerSchema.safeParse(raw)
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
        <div className="mb-1 flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F97316]/20">
            <BuildingOffice2Icon className="h-4 w-4 text-[#F97316]" />
          </div>
          <CardTitle className="text-xl font-semibold text-white">
            Devenir organisateur
          </CardTitle>
        </div>
        <CardDescription className="text-[#FEF3C7]/60">
          Créez et gérez vos événements sur Eventflow
        </CardDescription>
      </CardHeader>

      <CardContent>
        {/* Approval info banner */}
        <div className="mb-5 flex gap-3 rounded-lg border border-[#FBBF24]/20 bg-[#FBBF24]/5 px-4 py-3">
          <InformationCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#FBBF24]" />
          <p className="text-sm text-[#FBBF24]/80">
            Votre demande sera examinée par notre équipe sous 24–48 h. Vous
            recevrez un email dès que votre compte est activé.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {state?.error && (
            <div
              role="alert"
              className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400"
            >
              {state.error}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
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
              <Label htmlFor="org_name" className="text-[#FEF3C7]/80">
                Nom de l&apos;organisation
              </Label>
              <div className="relative">
                <BuildingOffice2Icon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#FEF3C7]/40" />
                <Input
                  id="org_name"
                  name="org_name"
                  type="text"
                  required
                  placeholder="Abidjan Events"
                  aria-invalid={!!fieldErrors.org_name}
                  className="border-white/10 bg-white/5 pl-9 text-white placeholder:text-white/30 focus-visible:border-[#F97316]/60 focus-visible:ring-[#F97316]/20"
                />
              </div>
              {fieldErrors.org_name && (
                <p className="text-xs text-red-400">{fieldErrors.org_name}</p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="phone" className="text-[#FEF3C7]/80">
                Téléphone
              </Label>
              <div className="relative">
                <PhoneIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#FEF3C7]/40" />
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  required
                  placeholder="+225 07 00 00 00 00"
                  aria-invalid={!!fieldErrors.phone}
                  className="border-white/10 bg-white/5 pl-9 text-white placeholder:text-white/30 focus-visible:border-[#F97316]/60 focus-visible:ring-[#F97316]/20"
                />
              </div>
              {fieldErrors.phone && (
                <p className="text-xs text-red-400">{fieldErrors.phone}</p>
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
                  placeholder="contact@org.com"
                  aria-invalid={!!fieldErrors.email}
                  className="border-white/10 bg-white/5 pl-9 text-white placeholder:text-white/30 focus-visible:border-[#F97316]/60 focus-visible:ring-[#F97316]/20"
                />
              </div>
              {fieldErrors.email && (
                <p className="text-xs text-red-400">{fieldErrors.email}</p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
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
                Confirmer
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
          </div>

          <Button
            type="submit"
            disabled={pending}
            size="lg"
            className="mt-2 w-full bg-[#F97316] font-semibold text-white shadow-lg shadow-[#F97316]/30 hover:bg-[#C2410C] disabled:opacity-60"
          >
            {pending ? "Envoi en cours…" : "Soumettre ma demande"}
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
          Simple visiteur ?{" "}
          <Link
            href="/register"
            className="font-medium text-[#FBBF24] hover:text-[#F97316] hover:underline"
          >
            Créer un compte utilisateur
          </Link>
        </p>
      </CardFooter>
    </Card>
  )
}
