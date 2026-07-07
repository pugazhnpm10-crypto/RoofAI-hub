"use client";
import { useQuery } from "@tanstack/react-query";
import { BarChart2, TrendingUp, Users, HardDrive } from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { KPICard } from "@/components/charts/KPICard";
import { ActivityChart } from "@/components/charts/ActivityChart";
import { analyticsService } from "@/services/analytics";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

const FALLBACK_DAILY = Array.from({ length: 30 }, (_, i) => ({
  date: new Date(2025, 0, i + 1).toISOString().slice(0, 10),
  count: 20 + Math.floor(i * 1.5 + (i % 5) * 8),
  size_mb: 100 + i * 15,
}));

const FALLBACK_UPLOADERS = [
  { user_id: 1, full_name: "Alex Johnson", upload_count: 312, total_size_mb: 1240 },
  { user_id: 2, full_name: "Maria Chen", upload_count: 287, total_size_mb: 980 },
  { user_id: 3, full_name: "Jake Williams", upload_count: 201, total_size_mb: 750 },
  { user_id: 4, full_name: "Sarah Davis", upload_count: 156, total_size_mb: 620 },
  { user_id: 5, full_name: "Tom Brown", upload_count: 98, total_size_mb: 380 },
];

function UploadBarTooltip({ active, payload, label }: { active?: boolean; payload?: { value: number }[]; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-bg-elevated border border-border rounded-lg px-3 py-2">
      <p className="text-xs text-text-muted mb-1">{label}</p>
      <p className="text-sm font-semibold text-text-primary">{payload[0].value} uploads</p>
    </div>
  );
}

export default function AnalyticsPage() {
  const { data: summary, isLoading: loadingSummary } = useQuery({
    queryKey: ["analytics", "summary"],
    queryFn: analyticsService.summary,
  });

  const { data: dailyData, isLoading: loadingDaily } = useQuery({
    queryKey: ["analytics", "daily", 30],
    queryFn: () => analyticsService.dailyUploads(30),
    placeholderData: FALLBACK_DAILY,
  });

  const { data: uploaders } = useQuery({
    queryKey: ["analytics", "uploaders"],
    queryFn: () => analyticsService.topUploaders(5),
    placeholderData: FALLBACK_UPLOADERS,
  });

  const s = summary ?? {
    total_jobs: 0, jobs_today: 0, total_uploads: 0, uploads_today: 0,
    storage_used_gb: 0, storage_limit_gb: 5, pending_qa: 0, completed_this_week: 0,
  };

  const topUploaders = uploaders ?? FALLBACK_UPLOADERS;
  const maxCount = Math.max(...topUploaders.map((u) => u.upload_count), 1);

  return (
    <div className="space-y-5 fade-in">
      <div>
        <h1 className="text-xl font-semibold text-text-primary">Analytics</h1>
        <p className="text-sm text-text-secondary mt-0.5">Platform performance overview</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard title="Total Uploads" value={s.total_uploads} change={15} icon={TrendingUp} color="indigo" loading={loadingSummary} />
        <KPICard title="Active Jobs" value={s.total_jobs} change={8} icon={BarChart2} color="green" loading={loadingSummary} />
        <KPICard title="Pending QA" value={s.pending_qa} change={-5} icon={Users} color="amber" loading={loadingSummary} />
        <KPICard title="Storage (GB)" value={`${s.storage_used_gb}`} suffix="GB" icon={HardDrive} color="blue" loading={loadingSummary} />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Upload Trend (30 Days)</CardTitle>
          </CardHeader>
          {loadingDaily ? (
            <div className="h-48 skeleton rounded-lg" />
          ) : (
            <ActivityChart data={dailyData ?? FALLBACK_DAILY} />
          )}
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Weekly Overview</CardTitle>
            <span className="text-xs text-text-muted">Last 7 days</span>
          </CardHeader>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart
              data={(dailyData ?? FALLBACK_DAILY).slice(-7)}
              margin={{ top: 5, right: 5, bottom: 0, left: -20 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" vertical={false} />
              <XAxis dataKey="date" tick={{ fill: "#555568", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => v.slice(5)} />
              <YAxis tick={{ fill: "#555568", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<UploadBarTooltip />} />
              <Bar dataKey="count" fill="#6366f1" radius={[3, 3, 0, 0]} maxBarSize={32} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Top Uploaders */}
      <Card>
        <CardHeader>
          <CardTitle>Top Uploaders</CardTitle>
          <span className="text-xs text-text-muted">All time</span>
        </CardHeader>
        <div className="space-y-3">
          {topUploaders.map((u, i) => (
            <div key={u.user_id} className="flex items-center gap-3">
              <span className="text-xs text-text-muted font-mono w-4">{i + 1}</span>
              <div className="w-7 h-7 rounded-full bg-accent/20 flex items-center justify-center flex-shrink-0">
                <span className="text-xs font-semibold text-accent">{u.full_name[0]}</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-sm text-text-primary">{u.full_name}</p>
                  <p className="text-xs text-text-muted">{u.upload_count} uploads</p>
                </div>
                <div className="h-1.5 bg-bg-hover rounded-full overflow-hidden">
                  <div
                    className="h-full bg-accent rounded-full transition-all duration-700"
                    style={{ width: `${(u.upload_count / maxCount) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
