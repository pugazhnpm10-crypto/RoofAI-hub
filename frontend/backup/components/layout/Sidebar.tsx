"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  LayoutDashboard, FolderOpen, Upload, BarChart3,
  Users, Bell, HardDrive, Star, Settings, LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/authStore";

const NAV = [
  {
    section: "Overview",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { label: "Analytics", href: "/analytics", icon: BarChart3 },
    ],
  },
  {
    section: "Jobs",
    items: [
      { label: "All Jobs", href: "/jobs", icon: FolderOpen, badge: "247" },
      { label: "Upload Job", href: "/jobs/new", icon: Upload },
      { label: "Favorites", href: "/favorites", icon: Star },
    ],
  },
  {
    section: "Admin",
    items: [
      { label: "Users", href: "/admin/users", icon: Users, adminOnly: true },
      { label: "Notifications", href: "/notifications", icon: Bell, badge: "4" },
      { label: "Storage", href: "/storage", icon: HardDrive },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();

  return (
    <aside className="w-[220px] min-w-[220px] flex flex-col bg-bg-2 border-r border-border h-screen">
      {/* Logo */}
      <div className="px-4 py-5 border-b border-border">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-info flex items-center justify-center flex-shrink-0">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M2 14L9 3l7 11H2z" fill="white" opacity=".9" />
              <path d="M6 14l3-5 3 5H6z" fill="white" opacity=".5" />
            </svg>
          </div>
          <div>
            <div className="text-sm font-semibold text-text">RoofAI Hub</div>
            <div className="text-[10px] text-text-3 uppercase tracking-wider">Dataset Platform</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto p-2 space-y-1">
        {NAV.map((section) => (
          <div key={section.section} className="mb-1">
            <div className="text-[10px] text-text-3 uppercase tracking-widest font-medium px-2 py-1.5 mt-2">
              {section.section}
            </div>
            {section.items
              .filter((item) => !("adminOnly" in item && item.adminOnly && user?.role !== "admin"))
              .map((item) => {
                const active = pathname.startsWith(item.href);
                return (
                  <Link key={item.href} href={item.href}>
                    <motion.div
                      whileTap={{ scale: 0.98 }}
                      className={cn(
                        "flex items-center gap-2.5 px-2.5 py-2 rounded-btn text-[13px] font-medium transition-colors cursor-pointer",
                        active
                          ? "bg-accent/15 text-accent-2"
                          : "text-text-2 hover:bg-bg-4 hover:text-text"
                      )}
                    >
                      <item.icon size={15} className="shrink-0" />
                      <span className="flex-1">{item.label}</span>
                      {"badge" in item && item.badge && (
                        <span className="text-[10px] bg-accent-3 text-white px-1.5 py-0.5 rounded-full font-semibold">
                          {item.badge}
                        </span>
                      )}
                    </motion.div>
                  </Link>
                );
              })}
          </div>
        ))}
      </nav>

      {/* User */}
      <div className="p-3 border-t border-border">
        <div className="flex items-center gap-2.5 p-2 rounded-btn bg-bg-4">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent to-info flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
            {user?.full_name?.slice(0, 2).toUpperCase() ?? "??"}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-medium text-text truncate">{user?.full_name}</div>
            <div className="text-[10px] text-text-3 capitalize">{user?.role}</div>
          </div>
          <button
            onClick={logout}
            className="text-text-3 hover:text-danger transition-colors p-1"
            title="Logout"
          >
            <LogOut size={13} />
          </button>
        </div>
      </div>
    </aside>
  );
}
