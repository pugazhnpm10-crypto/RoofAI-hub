"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, XCircle, Info, AlertTriangle, X, Bell } from "lucide-react";
import { Topbar } from "@/components/layout/Topbar";
import { formatRelative } from "@/lib/utils";

type NotifType = "success" | "error" | "warning" | "info";

interface Notif {
  id: number;
  type: NotifType;
  title: string;
  body: string;
  time: string;
  read: boolean;
}

const INITIAL: Notif[] = [
  { id: 1, type: "success", title: "Upload complete", body: "Job RF-2401 — 18 images, 2 videos uploaded successfully. Thumbnail generation in progress.", time: new Date(Date.now() - 120000).toISOString(), read: false },
  { id: 2, type: "info", title: "New upload started", body: "Marcus J. started uploading Job RF-2402 — 24 files queued.", time: new Date(Date.now() - 900000).toISOString(), read: false },
  { id: 3, type: "warning", title: "Duplicate detected", body: "Job RF-2399 address closely matches existing RF-2312 (331 Pine Crest Ln). Please review and merge, replace, or cancel.", time: new Date(Date.now() - 3600000).toISOString(), read: false },
  { id: 4, type: "success", title: "QA approved", body: "RF-2398 reviewed and approved by Admin. All 14 categories verified.", time: new Date(Date.now() - 7200000).toISOString(), read: false },
  { id: 5, type: "info", title: "New comment", body: "Tom R. commented on Job RF-2396: \"Pitch angles look correct per the spec sheet.\"", time: new Date(Date.now() - 10800000).toISOString(), read: true },
  { id: 6, type: "error", title: "Upload failed", body: "RF-2401 video chunk failed (attempt 3/5). The system is retrying automatically.", time: new Date(Date.now() - 14400000).toISOString(), read: true },
  { id: 7, type: "success", title: "Validation passed", body: "Folder Job_003 passed all 14 category checks. Ready to upload.", time: new Date(Date.now() - 18000000).toISOString(), read: true },
  { id: 8, type: "warning", title: "Storage warning", body: "70% of 3 TB storage is now used. At current rate, you'll hit capacity in ~5 months.", time: new Date(Date.now() - 86400000).toISOString(), read: true },
  { id: 9, type: "success", title: "Folder processed", body: "Job RF-2397 folder processed — 4 images auto-categorised, 1 PDF document attached.", time: new Date(Date.now() - 172800000).toISOString(), read: true },
  { id: 10, type: "info", title: "New user registered", body: "Diana L. (diana.l@roofpros.com) has created an account and is awaiting admin approval.", time: new Date(Date.now() - 259200000).toISOString(), read: true },
];

const ICONS: Record<NotifType, React.ElementType> = {
  success: CheckCircle2,
  error: XCircle,
  warning: AlertTriangle,
  info: Info,
};

const COLORS: Record<NotifType, string> = {
  success: "#22C984",
  error: "#FF4D6A",
  warning: "#FFB800",
  info: "#6C63FF",
};

const BORDER: Record<NotifType, string> = {
  success: "border-success/30",
  error: "border-danger/30",
  warning: "border-warning/30",
  info: "border-accent/30",
};

export default function NotificationsPage() {
  const [notifs, setNotifs] = useState<Notif[]>(INITIAL);
  const [filter, setFilter] = useState<"all" | "unread">("all");

  const markAllRead = () => setNotifs((n) => n.map((x) => ({ ...x, read: true })));
  const dismiss = (id: number) => setNotifs((n) => n.filter((x) => x.id !== id));
  const markRead = (id: number) => setNotifs((n) => n.map((x) => x.id === id ? { ...x, read: true } : x));

  const visible = notifs.filter((n) => filter === "all" || !n.read);
  const unread = notifs.filter((n) => !n.read).length;

  return (
    <div className="flex flex-col">
      <Topbar title="Notifications" />
      <div className="p-5">
        <div className="max-w-2xl space-y-4">

          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex gap-1.5 bg-bg-4 rounded-btn p-1">
                {(["all", "unread"] as const).map((f) => (
                  <button key={f} onClick={() => setFilter(f)}
                    className={`px-3 py-1 rounded-[7px] text-xs font-medium capitalize transition-all ${filter === f ? "bg-card text-text" : "text-text-3 hover:text-text-2"}`}>
                    {f} {f === "unread" && unread > 0 && `(${unread})`}
                  </button>
                ))}
              </div>
            </div>
            {unread > 0 && (
              <button onClick={markAllRead} className="btn-secondary text-xs py-1 px-3">
                <CheckCircle2 size={12} />
                Mark all read
              </button>
            )}
          </div>

          {/* List */}
          <AnimatePresence mode="popLayout">
            {visible.length === 0 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card text-center py-12">
                <Bell size={28} className="mx-auto text-text-3 mb-3" />
                <div className="text-sm text-text-2">No {filter === "unread" ? "unread " : ""}notifications</div>
              </motion.div>
            )}
            {visible.map((n) => {
              const Icon = ICONS[n.type];
              return (
                <motion.div
                  key={n.id}
                  layout
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: n.read ? 0.7 : 1, x: 0 }}
                  exit={{ opacity: 0, x: 12, height: 0 }}
                  onClick={() => markRead(n.id)}
                  className={`flex items-start gap-3 p-4 bg-card border rounded-card cursor-pointer hover:bg-card-2 transition-colors ${BORDER[n.type]} ${!n.read ? "bg-accent/2" : ""}`}
                >
                  <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ background: `${COLORS[n.type]}18` }}>
                    <Icon size={15} style={{ color: COLORS[n.type] }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-sm font-semibold text-text">{n.title}</span>
                      {!n.read && <span className="w-1.5 h-1.5 rounded-full bg-accent flex-shrink-0" />}
                    </div>
                    <div className="text-xs text-text-2 leading-relaxed">{n.body}</div>
                    <div className="text-[10px] text-text-3 mt-1.5">{formatRelative(n.time)}</div>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); dismiss(n.id); }}
                    className="text-text-3 hover:text-danger transition-colors flex-shrink-0 mt-0.5"
                  >
                    <X size={13} />
                  </button>
                </motion.div>
              );
            })}
          </AnimatePresence>

        </div>
      </div>
    </div>
  );
}
