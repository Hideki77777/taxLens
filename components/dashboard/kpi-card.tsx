import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn, formatCurrency, formatPercentage } from "@/lib/utils";
import type { KPIMetric } from "@/lib/types";

interface KPICardProps {
  metric: KPIMetric;
  format?: "currency" | "percentage" | "number";
  icon: React.ReactNode;
  colorScheme?: "default" | "emerald" | "amber" | "blue";
}

const colorSchemes = {
  default: {
    gradient: "kpi-gradient-cyan",
    iconBg: "bg-gray-600/40",
    iconColor: "text-gray-200",
    valueColor: "text-white",
    ringColor: "#e0e0e0",
    ringTrack: "rgba(224,224,224,0.15)",
    badgeBg: "bg-gray-600/40 text-gray-200",
  },
  emerald: {
    gradient: "kpi-gradient-green",
    iconBg: "bg-gray-600/40",
    iconColor: "text-gray-200",
    valueColor: "text-white",
    ringColor: "#d0d0d0",
    ringTrack: "rgba(208,208,208,0.15)",
    badgeBg: "bg-gray-600/40 text-gray-200",
  },
  amber: {
    gradient: "kpi-gradient-amber",
    iconBg: "bg-gray-600/40",
    iconColor: "text-gray-200",
    valueColor: "text-white",
    ringColor: "#c0c0c0",
    ringTrack: "rgba(192,192,192,0.15)",
    badgeBg: "bg-gray-600/40 text-gray-200",
  },
  blue: {
    gradient: "kpi-gradient-purple",
    iconBg: "bg-gray-600/40",
    iconColor: "text-gray-200",
    valueColor: "text-white",
    ringColor: "#b0b0b0",
    ringTrack: "rgba(176,176,176,0.15)",
    badgeBg: "bg-gray-600/40 text-gray-200",
  },
};

/** Renders a tiny SVG donut ring showing the variation percentage (capped at 100). */
function VariationRing({
  variation,
  ringColor,
  ringTrack,
}: {
  variation: number;
  ringColor: string;
  ringTrack: string;
}) {
  const size = 44;
  const radius = 17;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.min(Math.abs(variation), 100) / 100;
  const dash = pct * circumference;

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        {/* track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={ringTrack}
          strokeWidth={3}
        />
        {/* progress */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={ringColor}
          strokeWidth={3}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference}`}
        />
      </svg>
      {/* label in the center */}
      <span
        className="absolute text-[9px] font-bold tabular-nums"
        style={{ color: ringColor }}
      >
        {variation > 0 ? "+" : ""}
        {variation.toFixed(0)}%
      </span>
    </div>
  );
}

export function KPICard({ metric, format = "currency", icon, colorScheme = "default" }: KPICardProps) {
  const colors = colorSchemes[colorScheme];
  const isPositive = metric.trend === "up" ? metric.isPositiveWhenUp : !metric.isPositiveWhenUp;

  const formattedValue =
    format === "currency"
      ? formatCurrency(metric.value)
      : format === "percentage"
      ? formatPercentage(metric.value)
      : metric.formatted;

  return (
    <div
      className={cn(
        "relative rounded-2xl p-5 overflow-hidden transition-transform duration-200 hover:-translate-y-0.5",
        colors.gradient,
        "border border-white/5"
      )}
    >
      {/* top row: icon + ring */}
      <div className="flex items-start justify-between mb-4">
        <div
          className={cn(
            "flex h-10 w-10 items-center justify-center rounded-xl",
            colors.iconBg
          )}
        >
          <span className={cn("h-5 w-5", colors.iconColor)}>{icon}</span>
        </div>

        <VariationRing
          variation={metric.variation}
          ringColor={colors.ringColor}
          ringTrack={colors.ringTrack}
        />
      </div>

      {/* value */}
      <p className={cn("text-xl sm:text-2xl font-bold tabular-nums tracking-tight leading-none break-words", colors.valueColor)}>
        {formattedValue}
      </p>

      {/* label */}
      <p className="mt-1.5 text-xs font-medium text-gray-400 leading-snug">
        {metric.label}
      </p>

      {/* variation row */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        {metric.trend === "up" ? (
          <TrendingUp className={cn("h-3.5 w-3.5", isPositive ? "text-gray-300" : "text-red-400")} />
        ) : metric.trend === "down" ? (
          <TrendingDown className={cn("h-3.5 w-3.5", isPositive ? "text-gray-300" : "text-red-400")} />
        ) : (
          <Minus className="h-3.5 w-3.5 text-gray-600" />
        )}
        <span
          className={cn(
            "text-xs font-semibold tabular-nums",
            metric.trend === "stable"
              ? "text-gray-600"
              : isPositive
              ? "text-gray-300"
              : "text-red-400"
          )}
        >
          {metric.variation > 0 ? "+" : ""}
          {metric.variation.toFixed(1)}%
        </span>
        <span className="text-xs text-gray-600">{metric.variationLabel}</span>
      </div>

      {/* subtle glow in the bottom-right corner */}
      <div
        className="pointer-events-none absolute -bottom-6 -right-6 h-24 w-24 rounded-full opacity-10 blur-2xl"
        style={{ background: colors.ringColor }}
      />
    </div>
  );
}
