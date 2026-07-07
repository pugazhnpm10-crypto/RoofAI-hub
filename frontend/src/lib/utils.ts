import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { formatDistanceToNow, format } from "date-fns";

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

export function formatRelative(date: string): string {
  return formatDistanceToNow(new Date(date), { addSuffix: true });
}

export function formatDate(date: string): string {
  return format(new Date(date), "MMM d, yyyy");
}

export function formatDateTime(date: string): string {
  return format(new Date(date), "MMM d, yyyy · h:mm a");
}

export function generateId(): string {
  return Math.random().toString(36).slice(2, 9);
}

export function slugify(text: string): string {
  return text.toLowerCase().replace(/\s+/g, "-").replace(/[^\w-]/g, "");
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export const CATEGORY_LABELS: Record<string, string> = {
  overhead: "Overhead",
  north: "North",
  east: "East",
  west: "West",
  south: "South",
  street_view: "Street View",
  ground_altitude: "Ground Altitude",
  before: "Before",
  after: "After",
  roof_under: "Roof Under",
  "3d_viewer": "3D Viewer",
  pitch: "Pitch",
  height: "Height",
  qa: "QA",
  video: "Video",
  document: "Document",
  other: "Other",
};

export const CATEGORY_ICONS: Record<string, string> = {
  overhead: "🔝",
  north: "⬆",
  east: "➡",
  west: "⬅",
  south: "⬇",
  street_view: "🛣",
  ground_altitude: "📐",
  before: "📷",
  after: "🖼",
  roof_under: "🏠",
  "3d_viewer": "🎥",
  pitch: "📏",
  height: "📊",
  qa: "✓",
  video: "▶",
  document: "📄",
  other: "📁",
};
