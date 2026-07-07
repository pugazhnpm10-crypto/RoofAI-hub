"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { Badge } from "@/components/ui/Badge";
import {
  LayoutDashboard, Briefcase, Upload, BarChart2, Users,
  Settings, BookOpen, FileText, Brain, ChevronLeft,
  ChevronRight, HardDrive, LogOut, Building2,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/jobs", icon: Briefcase, label: "Jobs" },
  { href: "/upload", icon: Upload, label: "Upload" },
  { href: "/analytics", icon: BarChart2, label: "Analytics" },
  { href: "/users", icon: Users, label: "Users", roles: ["admin"] },
  { href: "/reports", icon: FileText, label: "Reports" },
  { href: "/training", icon: BookOpen, label: "Training" },
  { href: "/ai", icon: Brain, label: "AI Hub", badge: "Soon" },
  { href: "/settings", icon: Settings, label: "Settings" },
];

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <aside
      className={cn(
        "flex flex-col bg-bg-surface border-r border-border transition-all duration-300 relative h-screen flex-shrink-0",
        collapsed ? "w-16" : "w-56"
      )}
    >
      {/* Logo */}
      <div className={cn("flex items-center gap-3 p-4 border-b border-border", collapsed && "justify-center")}>
        <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center flex-shrink-0">
          <Building2 size={16} className="text-white" />
        </div>
        {!collapsed && (
          <div>
            <span className="text-sm font-semibold text-text-primary">RoofAI</span>
            <span className="text-xs text-text-muted block -mt-0.5">Hub</span>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 p-2 space-y-0.5 overflow-y-auto">
        {NAV_ITEMS.map(({ href, icon: Icon, label, badge, roles }) => {
          if (roles && user && !roles.includes(user.role)) return null;
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 px-2.5 py-2 rounded-lg text-sm transition-all duration-150 group relative",
                active
                  ? "bg-accent/10 text-accent font-medium"
                  : "text-text-secondary hover:text-text-primary hover:bg-bg-hover"
              )}
              title={collapsed ? label : undefined}
            >
              <Icon size={16} className="flex-shrink-0" />
              {!collapsed && (
                <>
                  <span className="flex-1">{label}</span>
                  {badge && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-accent/20 text-accent font-medium">
                      {badge}
                    </span>
                  )}
                </>
              )}
              {collapsed && active && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-accent rounded-r-full" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Storage */}
      {!collapsed && user && (
        <div className="px-3 py-2 mx-2 mb-2 bg-bg-elevated rounded-lg">
          <div className="flex items-center gap-2 mb-1.5">
            <HardDrive size={12} className="text-text-muted" />
            <span className="text-xs text-text-secondary">Storage</span>
          </div>
          <div className="h-1 bg-bg-hover rounded-full overflow-hidden">
            <div className="h-full w-2/5 bg-accent rounded-full" />
          </div>
          <p className="text-[11px] text-text-muted mt-1">2.1 GB / 5 GB used</p>
        </div>
      )}

      {/* User */}
      {user && (
        <div className={cn("p-2 border-t border-border", collapsed && "flex justify-center")}>
          {!collapsed ? (
            <div className="flex items-center gap-2.5 px-2 py-2 rounded-lg hover:bg-bg-hover cursor-pointer group">
              <div className="w-7 h-7 rounded-full bg-accent/20 flex items-center justify-center flex-shrink-0">
                <span className="text-xs font-semibold text-accent">
                  {user.full_name?.[0]?.toUpperCase() ?? "U"}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-text-primary truncate">{user.full_name}</p>
                <Badge label={user.role} type="role" className="text-[10px] px-1 py-0" />
              </div>
              <button
                onClick={logout}
                className="opacity-0 group-hover:opacity-100 text-text-muted hover:text-red-400 transition-all"
                title="Logout"
              >
                <LogOut size={13} />
              </button>
            </div>
          ) : (
            <button
              onClick={logout}
              className="text-text-muted hover:text-red-400 transition-colors p-2"
              title="Logout"
            >
              <LogOut size={15} />
            </button>
          )}
        </div>
      )}

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-bg-surface border border-border flex items-center justify-center text-text-muted hover:text-text-primary transition-colors z-10"
      >
        {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
      </button>
    </aside>
  );
}
