import { cn } from "@/lib/utils"

interface StatsCardProps {
  label: string
  value: string | number
  icon: React.ComponentType<{ className?: string }>
  trend?: {
    value: number
    label: string
  }
  className?: string
}

export function StatsCard({ label, value, icon: Icon, trend, className }: StatsCardProps) {
  const isPositive = trend && trend.value >= 0

  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-card p-5 shadow-sm",
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p className="mt-2 font-heading text-2xl font-bold text-foreground">{value}</p>
          {trend && (
            <p
              className={cn(
                "mt-1 text-xs font-medium",
                isPositive ? "text-emerald-600" : "text-destructive"
              )}
            >
              {isPositive ? "+" : ""}
              {trend.value}% {trend.label}
            </p>
          )}
        </div>
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#F97316]/10">
          <Icon className="size-5 text-[#F97316]" />
        </div>
      </div>
    </div>
  )
}
