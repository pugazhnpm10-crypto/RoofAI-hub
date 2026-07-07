"use client";

import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  AreaChart, Area, PieChart, Pie, Cell, Legend,
} from "recharts";
import { Topbar } from "@/components/layout/Topbar";
import { analyticsApi } from "@/lib/api";
import { formatBytes } from "@/lib/utils";

const PIE_COLORS = ["#6C63FF", "#00D4D4", "#FF7D3F", "#22C984", "#FFB800"];

const MOCK_DAILY = Array.from({ length: 30 }, (_, i) => ({
  date: `Jun ${i + 1}`,
  count: Math.floor(Math.random() * 60 + 8),
  images: Math.floor(Math.random() * 300 + 50),
}));

const MOCK_CATEGORIES = [
  { name: "3D Complete", value: 38 },
  { name: "3D Missing", value: 28 },
  { name: "3D No Video", value: 10 },
  { name: "2D Complete", value: 16 },
  { name: "2D Incomplete", value: 8 },
];

const MOCK_USERS = [
  { name: "Sarah K.", job_count: 42, storage: 310 },
  { name: "Marcus J.", job_count: 38, storage: 270 },
  { name: "Aisha P.", job_count: 29, storage: 198 },
  { name: "Tom R.", job_count: 24, storage: 165 },
  { name: "Diana L.", job_count: 18, storage: 124 },
  { name: "James W.", job_count: 12, storage: 88 },
];

const TOOLTIP_STYLE = {
  contentStyle: { background: "#1A1A24", border: "1px solid #2A2A3E", borderRadius: 8, fontSize: 11 },
  labelStyle: { color: "#6666A0" },
  itemStyle: { color: "#8B85FF" },
};

function StatCard({ label, value, sub, trend }: { label: string; value: string; sub: string; trend?: string }) {
  return (
    <div className="card">
      <div className="text-[11px] text-text-3 uppercase tracking-wider font-medium mb-2">{label}</div>
      <div className="text-2xl font-bold text-text">{value}</div>
      <div className="text-[11px] text-text-3 mt-1">
        {trend && <span className="text-success mr-1">{trend}</span>}
        {sub}
      </div>
    </div>
  );
}

export default function AnalyticsPage() {
  const { data: stats } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: () => analyticsApi.dashboard().then((r) => r.data),
    placeholderData: {
      total_jobs: 247, total_users: 24, total_images: 18340,
      total_videos: 891, total_storage_bytes: 2311744716800,
      jobs_3d: 189, jobs_2d: 58, today_uploads: 14,
      week_uploads: 89, month_uploads: 247,
    },
  });

  const { data: daily } = useQuery({
    queryKey: ["uploads-per-day", 30],
    queryFn: () => analyticsApi.uploadsPerDay(30).then((r) => r.data),
    placeholderData: MOCK_DAILY,
  });

  const { data: topUploaders } = useQuery({
    queryKey: ["top-uploaders"],
    queryFn: () => analyticsApi.topUploaders().then((r) => r.data),
    placeholderData: MOCK_USERS,
  });

  return (
    <div className="flex flex-col">
      <Topbar title="Analytics" />
      <div className="p-5 space-y-5">

        {/* Summary stats */}
        <div className="grid grid-cols-4 gap-3">
          <StatCard label="Jobs This Month" value={(stats?.month_uploads ?? 89).toString()} sub="vs last month" trend="↑ 24%" />
          <StatCard label="Images Uploaded" value={(stats?.total_images ?? 18340).toLocaleString()} sub="↑ 18% vs last month" />
          <StatCard label="Active Users" value={(stats?.total_users ?? 24).toString()} sub="4 new this month" trend="↑" />
          <StatCard label="Storage Used" value={formatBytes(stats?.total_storage_bytes ?? 2311744716800)} sub="of 3 TB total" />
        </div>

        {/* Charts row 1 */}
        <div className="grid grid-cols-2 gap-4">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card">
            <h3 className="text-sm font-semibold mb-4">Daily Uploads — Last 30 Days</h3>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={daily ?? MOCK_DAILY}>
                <defs>
                  <linearGradient id="uploadGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6C63FF" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6C63FF" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" tick={{ fill: "#6666A0", fontSize: 10 }} tickLine={false} axisLine={false} interval={4} />
                <YAxis tick={{ fill: "#6666A0", fontSize: 10 }} tickLine={false} axisLine={false} />
                <Tooltip {...TOOLTIP_STYLE} />
                <Area type="monotone" dataKey="count" stroke="#6C63FF" strokeWidth={2} fill="url(#uploadGrad)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="card">
            <h3 className="text-sm font-semibold mb-4">Images Uploaded — Last 30 Days</h3>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={daily ?? MOCK_DAILY}>
                <defs>
                  <linearGradient id="imgGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00D4D4" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#00D4D4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" tick={{ fill: "#6666A0", fontSize: 10 }} tickLine={false} axisLine={false} interval={4} />
                <YAxis tick={{ fill: "#6666A0", fontSize: 10 }} tickLine={false} axisLine={false} />
                <Tooltip {...TOOLTIP_STYLE} />
                <Area type="monotone" dataKey="images" stroke="#00D4D4" strokeWidth={2} fill="url(#imgGrad)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>
        </div>

        {/* Charts row 2 */}
        <div className="grid grid-cols-3 gap-4">
          {/* Storage breakdown */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }} className="card">
            <h3 className="text-sm font-semibold mb-4">Storage Breakdown</h3>
            <div className="space-y-3">
              {[
                { label: "Images (JPG/PNG)", size: "1.3 TB", pct: 62, color: "#6C63FF" },
                { label: "Videos (MP4)", size: "610 GB", pct: 29, color: "#00D4D4" },
                { label: "Documents", size: "190 GB", pct: 9, color: "#FF7D3F" },
              ].map((s) => (
                <div key={s.label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-text-2">{s.label}</span>
                    <span className="text-text-3">{s.size} ({s.pct}%)</span>
                  </div>
                  <div className="progress">
                    <div className="progress-fill" style={{ width: `${s.pct}%`, background: s.color }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 p-3 bg-bg-4 rounded-btn">
              <div className="flex justify-between text-xs mb-1">
                <span className="text-text-2">Total Used</span>
                <span className="text-text font-semibold">2.1 TB / 3 TB</span>
              </div>
              <div className="progress h-2">
                <div className="progress-fill" style={{ width: "70%" }} />
              </div>
              <div className="text-[10px] text-warning mt-1.5">⚠ 70% capacity used</div>
            </div>
          </motion.div>

          {/* Job category pie */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="card">
            <h3 className="text-sm font-semibold mb-4">Job Category Distribution</h3>
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie data={MOCK_CATEGORIES} cx="50%" cy="50%" innerRadius={40} outerRadius={65} dataKey="value" strokeWidth={0}>
                  {MOCK_CATEGORIES.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                </Pie>
                <Tooltip {...TOOLTIP_STYLE} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-1 mt-2">
              {MOCK_CATEGORIES.map((c, i) => (
                <div key={c.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full" style={{ background: PIE_COLORS[i] }} />
                    <span className="text-text-2">{c.name}</span>
                  </div>
                  <span className="text-text-3">{c.value}%</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* 2D vs 3D */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }} className="card">
            <h3 className="text-sm font-semibold mb-4">2D vs 3D Jobs</h3>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={[
                { month: "Jan", "3D": 28, "2D": 9 },
                { month: "Feb", "3D": 32, "2D": 11 },
                { month: "Mar", "3D": 41, "2D": 14 },
                { month: "Apr", "3D": 38, "2D": 12 },
                { month: "May", "3D": 45, "2D": 16 },
                { month: "Jun", "3D": 52, "2D": 18 },
              ]} barSize={10}>
                <XAxis dataKey="month" tick={{ fill: "#6666A0", fontSize: 10 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fill: "#6666A0", fontSize: 10 }} tickLine={false} axisLine={false} />
                <Tooltip {...TOOLTIP_STYLE} />
                <Bar dataKey="3D" fill="#6C63FF" radius={[2, 2, 0, 0]} />
                <Bar dataKey="2D" fill="#00D4D4" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            <div className="flex gap-4 mt-2 justify-center">
              <div className="flex items-center gap-1.5 text-xs text-text-2">
                <div className="w-2 h-2 rounded-full bg-accent" />3D Jobs
              </div>
              <div className="flex items-center gap-1.5 text-xs text-text-2">
                <div className="w-2 h-2 rounded-full bg-info" />2D Jobs
              </div>
            </div>
          </motion.div>
        </div>

        {/* Top uploaders table */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="card">
          <h3 className="text-sm font-semibold mb-4">Top Uploaders This Month</h3>
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th><th>User</th><th>Jobs</th><th>Images</th>
                <th>Storage</th><th>Share</th>
              </tr>
            </thead>
            <tbody>
              {(topUploaders ?? MOCK_USERS).map((u: any, i: number) => (
                <tr key={u.name}>
                  <td className="text-text-3 text-xs">#{i + 1}</td>
                  <td>
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-accent-3 text-white flex items-center justify-center text-[11px] font-bold">
                        {u.name.slice(0, 2).toUpperCase()}
                      </div>
                      <span className="text-sm font-medium">{u.name}</span>
                    </div>
                  </td>
                  <td className="text-text-2">{u.job_count}</td>
                  <td className="text-text-2">{(u.job_count * 430).toLocaleString()}</td>
                  <td className="text-text-3 text-xs">{u.storage ?? u.job_count * 7.4} GB</td>
                  <td>
                    <div className="flex items-center gap-2">
                      <div className="progress flex-1 max-w-[80px]">
                        <div className="progress-fill" style={{ width: `${Math.round((u.job_count / 42) * 100)}%` }} />
                      </div>
                      <span className="text-xs text-text-3">{Math.round((u.job_count / 42) * 100)}%</span>
                    </div>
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
