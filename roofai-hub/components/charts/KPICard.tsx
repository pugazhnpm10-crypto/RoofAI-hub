"use client";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

interface KPICardProps {
  title: string;
  value: number | string;
  change?: number;
  icon: LucideIcon;
  color?: "indigo" | "green" | "amber" | "blue" | "red" | "purple";
  suffix?: string;
  loading?: boolean;
}

const COLORS = {
  indigo: { bg: "bg-indigo-500/10", text: "text-indigo-400", border: "border-indigo-500/20" },
  green: { bg: "bg-green-500/10", text: "text-green-400", border: "border-green-500/20" },
  amber: { bg: "bg-amber-500/10", text: "text-amber-400", border: "border-amber-500/20" },
  blue: { bg: "bg-blue-500/10", text: "text-blue-400", border: "border-blue-500/20" },
  red: { bg: "bg-red-500/10", text: "text-red-400", border: "border-red-500/20" },
  purple: { bg: "bg-purple-500/10", text: "text-purple-400", border: "border-purple-500/20" },
};

function AnimatedNumber({ target }: { target: number }) {
  const [current, setCurrent] = useState(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const start = performance.now();
    const duration = 800;

    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCurrent(Math.round(eased * target));
      if (progress < 1) rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [target]);

  return <>{current.toLocaleString()}</>;
}

export function KPICard({
  title, value, change, icon: Icon, color = "indigo", suffix, loading
}: KPICardProps) {
  const c = COLORS[color];
  const isPositive = change !== undefined && change >= 0;

  if (loading) {
    return (
      <div className="bg-bg-surface border border-border rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="skeleton h-3 w-24 rounded" />
          <div className="skeleton h-8 w-8 rounded-lg" />
        </div>
        <div className="skeleton h-7 w-16 rounded" />
        <div className="skeleton h-3 w-20 rounded" />
      </div>
    );
  }

  return (
    <div className={cn("bg-bg-surface border rounded-xl p-4 fade-in", c.border, "hover:bg-bg-elevated transition-all duration-200")}>
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs text-text-secondary font-medium">{title}</p>
        <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center", c.bg)}>
          <Icon size={15} className={c.text} />
        </div>
      </div>
      <div className="flex items-end gap-2">
        <p className="text-2xl font-bold text-text-primary">
          {typeof value === "number" ? <AnimatedNumber target={value} /> : value}
          {suffix && <span className="text-sm font-normal text-text-secondary ml-1">{suffix}</span>}
        </p>
      </div>
      {change !== undefined && (
        <p className={cn("text-xs mt-1.5", isPositive ? "text-green-400" : "text-red-400")}>
          {isPositive ? "+" : ""}{change}% vs last week
        </p>
      )}
    </div>
  );
}
