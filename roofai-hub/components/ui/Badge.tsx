import { cn, STATUS_COLORS, ROLE_COLORS } from "@/lib/utils";

interface BadgeProps {
  label: string;
  type?: "status" | "role" | "custom";
  className?: string;
}

export function Badge({ label, type = "custom", className }: BadgeProps) {
  const key = label.toLowerCase().replace(/\s+/g, "_");
  const colorClass =
    type === "status"
      ? STATUS_COLORS[key] ?? "text-gray-400 bg-gray-400/10 border-gray-400/20"
      : type === "role"
      ? ROLE_COLORS[key] ?? "text-gray-400 bg-gray-400/10"
      : "";

  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border border-transparent capitalize",
        colorClass,
        className
      )}
    >
      {label.replace(/_/g, " ")}
    </span>
  );
}
