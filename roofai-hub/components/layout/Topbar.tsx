"use client";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { Search, Bell, Plus, Upload, Command } from "lucide-react";
import { Button } from "@/components/ui/Button";
import Link from "next/link";

const BREADCRUMBS: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/jobs": "Jobs",
  "/upload": "Upload",
  "/analytics": "Analytics",
  "/users": "Users",
  "/reports": "Reports",
  "/training": "Training",
  "/settings": "Settings",
  "/ai": "AI Hub",
};

export function Topbar() {
  const pathname = usePathname();
  const [search, setSearch] = useState("");

  const breadcrumb = BREADCRUMBS[pathname] ?? "";

  return (
    <header className="h-14 flex items-center justify-between px-5 border-b border-border bg-bg-surface/80 backdrop-blur-sm sticky top-0 z-30">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-text-muted">RoofAI</span>
        {breadcrumb && (
          <>
            <span className="text-text-muted">/</span>
            <span className="text-sm font-medium text-text-primary">{breadcrumb}</span>
          </>
        )}
      </div>

      {/* Search */}
      <div className="flex-1 max-w-xs mx-6">
        <div className="relative">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search…"
            className="w-full bg-bg-elevated border border-border rounded-lg pl-8 pr-10 py-1.5 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent transition-all"
          />
          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-0.5">
            <Command size={11} className="text-text-muted" />
            <span className="text-[10px] text-text-muted">K</span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        <Link href="/upload">
          <Button variant="ghost" size="sm" icon={<Upload size={14} />}>
            Upload
          </Button>
        </Link>
        <Link href="/jobs">
          <Button size="sm" icon={<Plus size={14} />}>
            New Job
          </Button>
        </Link>
        <button className="relative p-2 text-text-muted hover:text-text-primary hover:bg-bg-hover rounded-lg transition-colors">
          <Bell size={16} />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-accent rounded-full" />
        </button>
      </div>
    </header>
  );
}
