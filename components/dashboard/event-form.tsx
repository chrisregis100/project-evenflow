"use client"

import { useTransition, useState, useRef, useCallback } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { PhotoIcon, XMarkIcon } from "@heroicons/react/24/outline"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { createEvent, updateEvent } from "@/lib/actions/events"
import type { Event } from "@/types/database"

const CATEGORIES = [
  "Musique",
  "Festival",
  "Conférence",
  "Sport",
  "Culture",
  "Autre",
] as const

const schema = z.object({
  title: z.string().min(3, "Le titre doit contenir au moins 3 caractères"),
  description: z.string().optional(),
  category: z.string().min(1, "Veuillez sélectionner une catégorie"),
  location: z.string().optional(),
  starts_at: z.string().min(1, "La date de début est requise"),
  ends_at: z.string().optional(),
  is_public: z.boolean(),
})

type FormValues = z.infer<typeof schema>

function toDatetimeLocal(iso: string): string {
  const d = new Date(iso)
  return d.toISOString().slice(0, 16)
}

interface EventFormProps {
  event?: Event
}

export function EventForm({ event }: EventFormProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [coverFile, setCoverFile] = useState<File | null>(null)
  const [coverPreview, setCoverPreview] = useState<string | null>(
    event?.cover_url ?? null
  )
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const isEditing = !!event

  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: event?.title ?? "",
      description: event?.description ?? "",
      category: event?.category ?? "",
      location: event?.location ?? "",
      starts_at: event?.starts_at ? toDatetimeLocal(event.starts_at) : "",
      ends_at: event?.ends_at ? toDatetimeLocal(event.ends_at) : "",
      is_public: event?.is_public ?? false,
    },
  })

  const handleFileSelect = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Veuillez sélectionner une image")
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("L'image ne doit pas dépasser 5 Mo")
      return
    }
    setCoverFile(file)
    const url = URL.createObjectURL(file)
    setCoverPreview(url)
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragging(false)
      const file = e.dataTransfer.files[0]
      if (file) handleFileSelect(file)
    },
    [handleFileSelect]
  )

  const removeCover = (e: React.MouseEvent) => {
    e.stopPropagation()
    setCoverFile(null)
    setCoverPreview(null)
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  const onSubmit = (data: FormValues) => {
    startTransition(async () => {
      const formData = new FormData()
      formData.append("title", data.title)
      formData.append("description", data.description ?? "")
      formData.append("category", data.category)
      formData.append("location", data.location ?? "")
      formData.append("starts_at", data.starts_at)
      formData.append("ends_at", data.ends_at ?? "")
      formData.append("is_public", String(data.is_public))
      if (coverFile) formData.append("cover", coverFile)

      const result = isEditing
        ? await updateEvent(event.id, formData)
        : await createEvent(formData)

      if (result?.error) {
        toast.error(result.error)
      }
    })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-2">
        <Label>Image de couverture</Label>
        <div
          role="button"
          tabIndex={0}
          aria-label="Zone de téléversement d'image"
          className={`relative rounded-xl border-2 border-dashed transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
            isDragging
              ? "border-[#F97316] bg-[#F97316]/5"
              : "border-border hover:border-[#F97316]/50"
          }`}
          onDragOver={(e) => {
            e.preventDefault()
            setIsDragging(true)
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") fileInputRef.current?.click()
          }}
        >
          {coverPreview ? (
            <div className="relative h-52 w-full">
              <Image
                src={coverPreview}
                alt="Aperçu de la couverture"
                fill
                unoptimized
                className="rounded-xl object-cover"
              />
              <button
                type="button"
                aria-label="Supprimer l'image"
                onClick={removeCover}
                className="absolute top-2 right-2 rounded-full bg-black/60 p-1 text-white transition-colors hover:bg-black/80"
              >
                <XMarkIcon className="size-4" />
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center gap-2 py-12">
              <PhotoIcon className="size-10 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                Glissez une image ici ou{" "}
                <span className="font-medium text-[#F97316]">cliquez pour choisir</span>
              </p>
              <p className="text-xs text-muted-foreground">PNG, JPG, WEBP — max 5 Mo</p>
            </div>
          )}
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) handleFileSelect(file)
          }}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="title">Titre *</Label>
        <Input
          id="title"
          {...register("title")}
          placeholder="Ex: Festival de Jazz de Cotonou"
        />
        {errors.title && (
          <p className="text-sm text-destructive">{errors.title.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          {...register("description")}
          placeholder="Décrivez votre événement…"
          rows={4}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>Catégorie *</Label>
          <Controller
            control={control}
            name="category"
            render={({ field }) => (
              <Select
                value={field.value || undefined}
                onValueChange={(value) => field.onChange(value ?? "")}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Sélectionner une catégorie" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {errors.category && (
            <p className="text-sm text-destructive">{errors.category.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="location">Lieu</Label>
          <Input
            id="location"
            {...register("location")}
            placeholder="Ex: Palais des Congrès, Cotonou"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="starts_at">Date de début *</Label>
          <Input id="starts_at" type="datetime-local" {...register("starts_at")} />
          {errors.starts_at && (
            <p className="text-sm text-destructive">{errors.starts_at.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="ends_at">Date de fin</Label>
          <Input id="ends_at" type="datetime-local" {...register("ends_at")} />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Controller
          control={control}
          name="is_public"
          render={({ field }) => (
            <Checkbox
              id="is_public"
              checked={field.value}
              onCheckedChange={(checked) => field.onChange(checked)}
            />
          )}
        />
        <Label htmlFor="is_public" className="cursor-pointer font-normal">
          Événement public — visible dans le catalogue
        </Label>
      </div>

      <div className="flex gap-3 pt-2">
        <Button type="submit" disabled={isPending}>
          {isPending
            ? "Enregistrement…"
            : isEditing
              ? "Mettre à jour"
              : "Créer l'événement"}
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={isPending}
          onClick={() => router.push("/dashboard/events")}
        >
          Annuler
        </Button>
      </div>
    </form>
  )
}
