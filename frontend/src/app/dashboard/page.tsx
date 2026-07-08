"use client";

import dynamic from "next/dynamic";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
const BarChart = dynamic(() => import("recharts").then(m => m.BarChart), { ssr: false });
const Bar = dynamic(() => import("recharts").then(m => m.Bar), { ssr: false });
const Tooltip = dynamic(() => import("recharts").then(m => m.Tooltip), { ssr: false });
const ResponsiveContainer = dynamic(() => import("recharts").then(m => m.ResponsiveContainer), { ssr: false });

const PieChart = dynamic(() => import("recharts").then(m => m.PieChart), { ssr: false });
const Pie = dynamic(() => import("recharts").then(m => m.Pie), { ssr: false });
const Cell = dynamic(() => import("recharts").then(m => m.Cell), { ssr: false });
import { FolderOpen, Image, Video, HardDrive, TrendingUp } from "lucide-react";
import { Topbar } from "@/components/layout/Topbar";
import { analyticsApi, jobsApi } from "@/lib/api";
import { formatBytes, formatRelative } from "@/lib/utils";
import type { DashboardStats, Job } from "@/types";

const CARD_VARIANTS = {
  hidden: { opacity: 0, y: 16 },
  show: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.06 } }),
};

function StatCard({
  label, value, icon: Icon, sub, i,
}: {
  label: string; value: string; icon: React.ElementType; sub: string; i: number;
}) {
  return (
    <motion.div variants={CARD_VARIANTS} custom={i} initial="hidden" animate="show" className="card">
      <div className="flex items-start justify-between mb-3">
        <span className="text-[11px] text-text-3 uppercase tracking-wider font-medium">{label}</span>
        <div className="w-7 h-7 rounded-lg bg-accent/10 flex items-center justify-center">
          <Icon size={14} className="text-accent-2" />
        </div>
      </div>
      <div className="text-2xl font-bold text-text">{value}</div>
      <div className="text-[11px] text-text-3 mt-1 flex items-center gap-1">
        <TrendingUp size={10} className="text-success" />
        {sub}
      </div>
    </motion.div>
  );
}

const PIE_COLORS = ["#6C63FF", "#00D4D4", "#2A2A3E"];

export default function DashboardPage() {
  const { data: stats } = useQuery<DashboardStats>({
    queryKey: ["dashboard-stats"],
    queryFn: () => analyticsApi.dashboard().then((r) => r.data),
  });

  const { data: uploadsPerDay } = useQuery({
    queryKey: ["uploads-per-day"],
    queryFn: () => analyticsApi.uploadsPerDay(14).then((r) => r.data),
  });

  const { data: topUploaders } = useQuery({
    queryKey: ["top-uploaders"],
    queryFn: () => analyticsApi.topUploaders().then((r) => r.data),
  });

  const { data: recentActivity } = useQuery({
    queryKey: ["recent-activity"],
    queryFn: () => analyticsApi.recentActivity(8).then((r) => r.data),
  });

  const { data: recentJobs } = useQuery({
    queryKey: ["jobs", { page: 1, per_page: 6 }],
    queryFn: () => jobsApi.list({ page: 1, per_page: 6 }).then((r) => r.data),
  });

  const pieData = [
    { name: "3D Jobs", value: stats?.jobs_3d ?? 189 },
    { name: "2D Jobs", value: stats?.jobs_2d ?? 58 },
    { name: "In Progress", value: 14 },
  ];

  return (
    <div className="flex flex-col">
      <Topbar title="Dashboard" />
      <div className="p-5 space-y-5">

        {/* Stats row 1 */}
        <div className="grid grid-cols-4 gap-3">
          <StatCard i={0} label="Total Jobs" icon={FolderOpen}
            value={(stats?.total_jobs ?? 247).toLocaleString()}
            sub="↑ 12 this week" />
          <StatCard i={1} label="Total Images" icon={Image}
            value={(stats?.total_images ?? 18340).toLocaleString()}
            sub="↑ 847 today" />
          <StatCard i={2} label="Total Videos" icon={Video}
            value={(stats?.total_videos ?? 891).toLocaleString()}
            sub="↑ 23 today" />
          <StatCard i={3} label="Storage Used" icon={HardDrive}
            value={formatBytes(stats?.total_storage_bytes ?? 2311744716800)}
            sub="0.9 TB remaining" />
        </div>

        {/* Stats row 2 */}
        <div className="grid grid-cols-4 gap-3">
          {[
            { label: "3D Jobs", value: stats?.jobs_3d ?? 189, sub: "76.5% of total" },
            { label: "2D Jobs", value: stats?.jobs_2d ?? 58, sub: "23.5% of total" },
            { label: "Today Uploads", value: stats?.today_uploads ?? 14, sub: "Active uploaders: 6" },
            { label: "QA Pending", value: 23, sub: "Requires review" },
          ].map((s, i) => (
            <motion.div key={s.label} variants={CARD_VARIANTS} custom={i + 4} initial="hidden" animate="show" className="card">
              <div className="text-[11px] text-text-3 uppercase tracking-wider font-medium mb-2">{s.label}</div>
              <div className="text-2xl font-bold text-text">{s.value}</div>
              <div className="text-[11px] text-text-3 mt-1">{s.sub}</div>
            </motion.div>
          ))}
        </div>

        {/* Charts + Recent Jobs */}
        <div className="grid grid-cols-3 gap-4">
          {/* Recent jobs — 2 col */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="col-span-2 card">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold">Recent Jobs</h3>
              <a href="/jobs" className="text-xs text-accent-2 hover:underline">View all →</a>
            </div>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Job</th><th>Type</th><th>Files</th><th>QA</th><th>Date</th>
                </tr>
              </thead>
              <tbody>
                {(recentJobs?.items ?? MOCK_JOBS).map((job: Job) => (
                  <tr key={job.job_id} className="cursor-pointer" onClick={() => window.location.href = `/jobs/${job.job_id}`}>
                    <td>
                      <div className="font-medium text-text text-[13px] truncate max-w-[220px]">{job.property_address}</div>
                      <div className="text-[11px] text-text-3 font-mono">{job.job_id}</div>
                    </td>
                    <td><span className={`badge badge-${job.job_type}`}>{job.job_type.toUpperCase()}</span></td>
                    <td className="text-text-2 text-xs">{job.image_count}img{job.video_count ? ` · ${job.video_count}vid` : ""}</td>
                    <td><span className={`badge badge-${job.qa_status}`}>{job.qa_status}</span></td>
                    <td className="text-text-3 text-xs">{formatRelative(job.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </motion.div>

          {/* Right column */}
          <div className="flex flex-col gap-4">
            {/* Upload chart */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }} className="card">
              <h3 className="text-sm font-semibold mb-3">Weekly Uploads</h3>
              <ResponsiveContainer width="100%" height={80}>
                <BarChart data={uploadsPerDay ?? MOCK_BARS} barSize={8}>
                  <Bar dataKey="count" fill="#6C63FF" radius={[2, 2, 0, 0]} />
                  <Tooltip
                    contentStyle={{ background: "#1A1A24", border: "1px solid #2A2A3E", borderRadius: 8, fontSize: 11 }}
                    labelStyle={{ color: "#6666A0" }}
                    itemStyle={{ color: "#8B85FF" }}
                  />
                </BarChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Pie chart */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="card">
              <h3 className="text-sm font-semibold mb-3">Job Types</h3>
              <div className="flex items-center gap-3">
                <PieChart width={80} height={80}>
                  <Pie data={pieData} cx={35} cy={35} innerRadius={24} outerRadius={36} dataKey="value" strokeWidth={0}>
                    {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                  </Pie>
                </PieChart>
                <div className="space-y-1.5 text-xs">
                  {pieData.map((d, i) => (
                    <div key={d.name} className="flex items-center gap-2 text-text-2">
                      <div className="w-2 h-2 rounded-full" style={{ background: PIE_COLORS[i] }} />
                      {d.name} — {d.value}
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Activity + Top Uploaders */}
        <div className="grid grid-cols-2 gap-4">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45 }} className="card">
            <h3 className="text-sm font-semibold mb-3">Recent Activity</h3>
            <div className="space-y-0">
              {(recentActivity ?? MOCK_ACTIVITY).map((a: any, i: number) => (
                <div key={i} className="flex gap-2.5 py-2.5 border-b border-border/40 last:border-0">
                  <div className="w-7 h-7 rounded-full bg-accent/15 text-accent-2 flex items-center justify-center text-xs flex-shrink-0">↑</div>
                  <div>
                    <div className="text-[13px] text-text">{a.action ?? a.detail ?? "Action"}</div>
                    <div className="text-[11px] text-text-3 mt-0.5">{a.user ?? "User"} · {formatRelative(a.created_at)}</div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="card">
            <h3 className="text-sm font-semibold mb-3">Most Active Users</h3>
            {(topUploaders ?? MOCK_USERS).map((u: any) => (
              <div key={u.user_id ?? u.name} className="flex items-center gap-2.5 py-2 border-b border-border/40 last:border-0">
                <div className="w-7 h-7 rounded-full bg-accent-3 text-white flex items-center justify-center text-[11px] font-bold flex-shrink-0">
                  {(u.name ?? "U").slice(0, 2).toUpperCase()}
                </div>
                <div className="flex-1 text-[13px] text-text">{u.name}</div>
                <div className="text-xs text-text-3">{u.job_count} jobs</div>
              </div>
            ))}
          </motion.div>
        </div>

      </div>
    </div>
  );
}

// ─── Mock data for demo ───────────────────────────────────────────────────────
const MOCK_JOBS: Partial<Job>[] = [
  { job_id: "RF-2401", property_address: "142 Maple Ridge Dr, Houston TX", job_type: "3d", image_count: 18, video_count: 2, qa_status: "approved", created_at: new Date(Date.now() - 7200000).toISOString() },
  { job_id: "RF-2400", property_address: "87 Sunview Blvd, Austin TX", job_type: "3d", image_count: 14, video_count: 1, qa_status: "pending", created_at: new Date(Date.now() - 18000000).toISOString() },
  { job_id: "RF-2399", property_address: "331 Pine Crest Ln, Dallas TX", job_type: "2d", image_count: 3, video_count: 0, qa_status: "approved", created_at: new Date(Date.now() - 86400000).toISOString() },
  { job_id: "RF-2398", property_address: "56 Oak Valley Rd, San Antonio TX", job_type: "3d", image_count: 21, video_count: 3, qa_status: "approved", created_at: new Date(Date.now() - 86400000).toISOString() },
  { job_id: "RF-2397", property_address: "918 Cedar Glen Way, Plano TX", job_type: "2d", image_count: 4, video_count: 0, qa_status: "pending", created_at: new Date(Date.now() - 172800000).toISOString() },
];
const MOCK_BARS = Array.from({ length: 14 }, (_, i) => ({ date: `Day ${i + 1}`, count: Math.floor(Math.random() * 50 + 10) }));
const MOCK_ACTIVITY = [
  { action: "Sarah K. uploaded Job RF-2401 — 1.8 GB", user: "Sarah K.", created_at: new Date(Date.now() - 7200000).toISOString() },
  { action: "QA approved Job RF-2398 — 21 images reviewed", user: "Admin", created_at: new Date(Date.now() - 14400000).toISOString() },
  { action: "Tom R. added 3 comments on RF-2396", user: "Tom R.", created_at: new Date(Date.now() - 21600000).toISOString() },
  { action: "Marcus J. edited metadata for RF-2400", user: "Marcus J.", created_at: new Date(Date.now() - 28800000).toISOString() },
];
const MOCK_USERS = [
  { name: "Sarah K.", job_count: 42 },
  { name: "Marcus J.", job_count: 38 },
  { name: "Aisha P.", job_count: 29 },
  { name: "Tom R.", job_count: 24 },
  { name: "Diana L.", job_count: 18 },
];
