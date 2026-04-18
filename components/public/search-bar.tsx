"use client"

import { useState, useCallback, useTransition } from "react"
import { useRouter, useSearchParams, usePathname } from "next/navigation"
import { MagnifyingGlassIcon, FunnelIcon } from "@heroicons/react/24/outline"

const CATEGORIES = [
  { value: "all", label: "Toutes les catégories" },
  { value: "Musique", label: "🎵 Musique" },
  { value: "Festival", label: "🎪 Festival" },
  { value: "Conférence", label: "🎤 Conférence" },
  { value: "Sport", label: "⚽ Sport" },
  { value: "Culture", label: "🎭 Culture" },
  { value: "Autre", label: "✨ Autre" },
]

export function SearchBar() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()

  const [searchValue, setSearchValue] = useState(searchParams.get("search") ?? "")
  const [categoryValue, setCategoryValue] = useState(searchParams.get("category") ?? "all")

  const updateParams = useCallback(
    (search: string, category: string) => {
      const params = new URLSearchParams(searchParams.toString())

      if (search) {
        params.set("search", search)
      } else {
        params.delete("search")
      }

      if (category && category !== "all") {
        params.set("category", category)
      } else {
        params.delete("category")
      }

      startTransition(() => {
        router.replace(`${pathname}?${params.toString()}`, { scroll: false })
      })
    },
    [router, pathname, searchParams]
  )

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setSearchValue(value)
    updateParams(value, categoryValue)
  }

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value
    setCategoryValue(value)
    updateParams(searchValue, value)
  }

  const handleClear = () => {
    setSearchValue("")
    setCategoryValue("all")
    startTransition(() => {
      router.replace(pathname, { scroll: false })
    })
  }

  const hasFilters = searchValue || categoryValue !== "all"

  return (
    <div
      className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4"
      role="search"
      aria-label="Rechercher des événements"
    >
      <div className="relative flex-1">
        <MagnifyingGlassIcon
          className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-muted-foreground pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="search"
          value={searchValue}
          onChange={handleSearchChange}
          placeholder="Rechercher un événement..."
          className="h-11 w-full rounded-xl border border-input bg-white pl-10 pr-4 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#F97316]/50 focus:border-[#F97316] transition-all"
          aria-label="Rechercher par nom d'événement"
        />
        {isPending && (
          <div
            className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 rounded-full border-2 border-[#F97316] border-t-transparent animate-spin"
            aria-label="Chargement..."
            role="status"
          />
        )}
      </div>

      <div className="relative">
        <FunnelIcon
          className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none"
          aria-hidden="true"
        />
        <select
          value={categoryValue}
          onChange={handleCategoryChange}
          className="h-11 appearance-none rounded-xl border border-input bg-white pl-9 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-[#F97316]/50 focus:border-[#F97316] transition-all cursor-pointer sm:min-w-[200px]"
          aria-label="Filtrer par catégorie"
        >
          {CATEGORIES.map((cat) => (
            <option key={cat.value} value={cat.value}>
              {cat.label}
            </option>
          ))}
        </select>
        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true">
          <svg className="size-4 text-muted-foreground" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
          </svg>
        </div>
      </div>

      {hasFilters && (
        <button
          onClick={handleClear}
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-orange-200 bg-orange-50 px-4 text-sm font-medium text-[#C2410C] hover:bg-orange-100 transition-colors whitespace-nowrap"
          aria-label="Effacer tous les filtres"
          tabIndex={0}
          onKeyDown={(e) => e.key === "Enter" && handleClear()}
        >
          Effacer les filtres
        </button>
      )}
    </div>
  )
}
