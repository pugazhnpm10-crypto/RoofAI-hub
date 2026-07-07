import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

export function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toString();
}

export function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function timeAgo(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diff = Math.floor((now - then) / 1000);
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export const STATUS_COLORS: Record<string, string> = {
  pending: "text-yellow-400 bg-yellow-400/10 border-yellow-400/20",
  in_progress: "text-blue-400 bg-blue-400/10 border-blue-400/20",
  qa_review: "text-purple-400 bg-purple-400/10 border-purple-400/20",
  completed: "text-green-400 bg-green-400/10 border-green-400/20",
  archived: "text-gray-400 bg-gray-400/10 border-gray-400/20",
  passed: "text-green-400 bg-green-400/10 border-green-400/20",
  failed: "text-red-400 bg-red-400/10 border-red-400/20",
  not_required: "text-gray-400 bg-gray-400/10 border-gray-400/20",
  low: "text-gray-400 bg-gray-400/10 border-gray-400/20",
  medium: "text-blue-400 bg-blue-400/10 border-blue-400/20",
  high: "text-orange-400 bg-orange-400/10 border-orange-400/20",
  urgent: "text-red-400 bg-red-400/10 border-red-400/20",
};

export const ROLE_COLORS: Record<string, string> = {
  admin: "text-purple-400 bg-purple-400/10",
  qa: "text-blue-400 bg-blue-400/10",
  uploader: "text-green-400 bg-green-400/10",
  viewer: "text-gray-400 bg-gray-400/10",
};
