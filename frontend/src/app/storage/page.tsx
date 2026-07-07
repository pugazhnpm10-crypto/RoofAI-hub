"use client";

import { motion } from "framer-motion";
import { HardDrive, AlertTriangle, TrendingUp, Trash2 } from "lucide-react";
import { Topbar } from "@/components/layout/Topbar";
import { formatBytes } from "@/lib/utils";

const USED_BYTES = 2_311_744_716_800;
const TOTAL_BYTES = 3_298_534_883_328; // 3 TB
const PCT = Math.round((USED_BYTES / TOTAL_BYTES) * 100);

const BY_TYPE = [
  { label: "Images (JPEG/PNG)", bytes: 1_395_864_371_200, pct: 62, color: "#6C63FF" },
  { label: "Videos (MP4)", bytes: 654_311_473_152, pct: 29, color: "#00D4D4" },
  { label: "Documents (PDF/TXT)", bytes: 203_655_942_144, pct: 9, color: "#FF7D3F" },
  { label: "Thumbnails (cache)", bytes: 30_064_771_072, pct: 1, color: "#2A2A3E" },
  { label: "Temp / Chunk files", bytes: 12_884_901_888, pct: 0.5, color: "#2A2A3E" },
];

const BY_USER = [
  { name: "Sarah K.", gb: 310, color: "#6C63FF" },
  { name: "Marcus J.", gb: 270, color: "#00D4D4" },
  { name: "Aisha P.", gb: 198, color: "#FF7D3F" },
  { name: "Tom R.", gb: 165, color: "#22C984" },
  { name: "Diana L.", gb: 124, color: "#FFB800" },
  { name: "Others", gb: 483, color: "#353550" },
];

const TOTAL_GB = 3072;

export default function StoragePage() {
  return (
    <div className="flex flex-col">
      <Topbar title="Storage" />
      <div className="p-5 space-y-5">

        {/* Top stats */}
        <div className="grid grid-cols-4 gap-3">
          {[
            { label: "Total Allocated", value: "3 TB", sub: "3,072 GB", icon: HardDrive },
            { label: "Used", value: formatBytes(USED_BYTES), sub: `${PCT}% consumed`, icon: TrendingUp },
            { label: "Available", value: formatBytes(TOTAL_BYTES - USED_BYTES), sub: "remaining", icon: HardDrive },
            { label: "Utilization", value: `${PCT}%`, sub: "Approaching limit", icon: AlertTriangle },
          ].map(({ label, value, sub, icon: Icon }, i) => (
            <motion.div key={label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="card">
              <div className="flex items-start justify-between mb-3">
                <span className="text-[11px] text-text-3 uppercase tracking-wider">{label}</span>
                <Icon size={14} className="text-text-3" />
              </div>
              <div className="text-2xl font-bold">{value}</div>
              <div className="text-[11px] text-text-3 mt-1">{sub}</div>
            </motion.div>
          ))}
        </div>

        {/* Main storage bar */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="card">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold">Overall Storage Usage</h3>
            <span className={`text-xs font-medium ${PCT >= 80 ? "text-danger" : PCT >= 60 ? "text-warning" : "text-success"}`}>
              {PCT}% used
            </span>
          </div>
          <div className="h-4 bg-bg-4 rounded-full overflow-hidden mb-2">
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${PCT}%`,
                background: PCT >= 80 ? "#FF4D6A" : PCT >= 60 ? "#FFB800" : "linear-gradient(90deg, #6C63FF, #00D4D4)",
              }}
            />
          </div>
          <div className="flex justify-between text-xs text-text-3">
            <span>{formatBytes(USED_BYTES)} used</span>
            <span>{formatBytes(TOTAL_BYTES - USED_BYTES)} free</span>
            <span>{formatBytes(TOTAL_BYTES)} total</span>
          </div>
          {PCT >= 70 && (
            <div className="mt-3 flex items-start gap-2 p-3 bg-warning/5 border border-warning/20 rounded-btn">
              <AlertTriangle size={14} className="text-warning mt-0.5 flex-shrink-0" />
              <div className="text-xs text-warning">
                At current growth (~180 GB/month) you will reach capacity in approximately 5 months. Consider upgrading or archiving old jobs.
              </div>
              <button className="btn-primary text-[11px] py-1 px-3 ml-auto flex-shrink-0">Upgrade</button>
            </div>
          )}
        </motion.div>

        {/* By type + by user */}
        <div className="grid grid-cols-2 gap-4">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }} className="card">
            <h3 className="text-sm font-semibold mb-4">Storage by File Type</h3>
            <div className="space-y-4">
              {BY_TYPE.map((t) => (
                <div key={t.label}>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-text-2">{t.label}</span>
                    <span className="text-text-3">{formatBytes(t.bytes)} ({t.pct}%)</span>
                  </div>
                  <div className="progress h-2">
                    <div className="progress-fill" style={{ width: `${t.pct}%`, background: t.color }} />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="card">
            <h3 className="text-sm font-semibold mb-4">Storage by User</h3>
            <div className="space-y-3">
              {BY_USER.map((u) => (
                <div key={u.name} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                    style={{ background: u.color }}>
                    {u.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-text-2">{u.name}</span>
                      <span className="text-text-3">{u.gb} GB</span>
                    </div>
                    <div className="progress h-1.5">
                      <div className="progress-fill" style={{ width: `${Math.round((u.gb / TOTAL_GB) * 100 * 3)}%`, background: u.color }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Large files */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }} className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold">Largest Jobs</h3>
            <button className="btn-secondary text-xs py-1 px-3">
              <Trash2 size={12} />
              Clean up
            </button>
          </div>
          <table className="data-table">
            <thead>
              <tr><th>Job ID</th><th>Address</th><th>Type</th><th>Files</th><th>Size</th><th>Age</th><th></th></tr>
            </thead>
            <tbody>
              {[
                ["RF-2398", "56 Oak Valley Rd, San Antonio TX", "3D", 26, "2.4 GB", "1 day ago"],
                ["RF-2401", "142 Maple Ridge Dr, Houston TX", "3D", 21, "1.8 GB", "2 hours ago"],
                ["RF-2396", "7 Lakewood Terrace, Frisco TX", "3D", 19, "1.6 GB", "3 days ago"],
                ["RF-2400", "87 Sunview Blvd, Austin TX", "3D", 15, "1.2 GB", "5 hours ago"],
                ["RF-2395", "204 Birch Hollow Ct, Irving TX", "3D", 18, "1.1 GB", "5 days ago"],
              ].map(([id, addr, type, files, size, age]) => (
                <tr key={id as string}>
                  <td className="font-mono text-xs text-accent-2">{id}</td>
                  <td className="text-sm text-text max-w-[200px] truncate">{addr}</td>
                  <td><span className={`badge badge-${(type as string).toLowerCase()}`}>{type}</span></td>
                  <td className="text-text-2 text-xs">{files as number} files</td>
                  <td className="text-text font-medium text-xs">{size}</td>
                  <td className="text-text-3 text-xs">{age}</td>
                  <td>
                    <button className="btn-secondary text-[11px] py-1 px-2">
                      <Trash2 size={11} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>

      </div>
    </div>
  );
}
