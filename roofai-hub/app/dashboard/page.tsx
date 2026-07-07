"use client";
import { useQuery } from "@tanstack/react-query";
import {
  Briefcase, Upload, HardDrive, CheckSquare,
  TrendingUp, Clock, Users, Activity,
} from "lucide-react";
import { KPICard } from "@/components/charts/KPICard";
import { ActivityChart } from "@/components/charts/ActivityChart";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { analyticsService } from "@/services/analytics";
import { jobsService } from "@/services/jobs";
import { formatDate, formatBytes } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";

// Static fallback data for when API is unavailable
const FALLBACK_SUMMARY = {
  total_jobs: 248,
  jobs_today: 12,
  total_uploads: 3_847,
  uploads_today: 64,
  storage_used_gb: 2.1,
  storage_limit_gb: 5,
  pending_qa: 18,
  completed_this_week: 43,
};

const FALLBACK_DAILY = Array.from({ length: 14 }, (_, i) => {
  const d = new Date(2025, 0, i + 1);
  return {
    date: d.toISOString().slice(0, 10),
    count: 30 + i * 3 + (i % 3) * 10,
    size_mb: 150 + i * 20,
  };
});

const FALLBACK_JOBS = [
  { id: 1, title: "123 Oak St Inspection", customer_name: "Smith Roofing", status: "in_progress", priority: "high", created_at: new Date(Date.now() - 86400000).toISOString() },
  { id: 2, title: "456 Maple Ave Survey", customer_name: "Jones Properties", status: "qa_review", priority: "medium", created_at: new Date(Date.now() - 172800000).toISOString() },
  { id: 3, title: "789 Pine Rd Assessment", customer_name: "Davis LLC", status: "pending", priority: "urgent", created_at: new Date(Date.now() - 259200000).toISOString() },
  { id: 4, title: "321 Elm St Check", customer_name: "Wilson Group", status: "completed", priority: "low", created_at: new Date(Date.now() - 345600000).toISOString() },
];

export default function DashboardPage() {
  const { user } = useAuth();

  const { data: summary, isLoading: loadingSummary } = useQuery({
    queryKey: ["analytics", "summary"],
    queryFn: analyticsService.summary,
    placeholderData: FALLBACK_SUMMARY,
  });

  const { data: dailyData, isLoading: loadingDaily } = useQuery({
    queryKey: ["analytics", "daily"],
    queryFn: () => analyticsService.dailyUploads(14),
    placeholderData: FALLBACK_DAILY,
  });

  const { data: jobsData, isLoading: loadingJobs } = useQuery({
    queryKey: ["jobs", "recent"],
    queryFn: () => jobsService.list({ per_page: 5 }),

  });

  const s = summary ?? FALLBACK_SUMMARY;
  const storagePercent = Math.round((s.storage_used_gb / s.storage_limit_gb) * 100);
  const recentJobs = jobsData?.items ?? FALLBACK_JOBS;

  return (
    <div className="space-y-6 fade-in">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold text-text-primary">
          Good morning{user ? `, ${user.full_name.split(" ")[0]}` : ""}
        </h1>
        <p className="text-sm text-text-secondary mt-0.5">
          Here&apos;s what&apos;s happening with your roofing projects today.
        </p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard title="Total Jobs" value={s.total_jobs} change={8} icon={Briefcase} color="indigo" loading={loadingSummary} />
        <KPICard title="Uploads Today" value={s.uploads_today} change={12} icon={Upload} color="green" loading={loadingSummary} />
        <KPICard title="Pending QA" value={s.pending_qa} change={-3} icon={CheckSquare} color="amber" loading={loadingSummary} />
        <KPICard
          title="Storage Used"
          value={`${s.storage_used_gb}`}
          suffix={`/ ${s.storage_limit_gb} GB`}
          icon={HardDrive}
          color="blue"
          loading={loadingSummary}
        />
      </div>

      {/* Second row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard title="Completed (Week)" value={s.completed_this_week} change={5} icon={TrendingUp} color="green" loading={loadingSummary} />
        <KPICard title="Jobs Today" value={s.jobs_today} change={2} icon={Clock} color="purple" loading={loadingSummary} />
        <KPICard title="Total Uploads" value={s.total_uploads} icon={Activity} color="indigo" loading={loadingSummary} />
        <KPICard title="Active Users" value={24} change={1} icon={Users} color="blue" loading={loadingSummary} />
      </div>

      {/* Charts + Recent Jobs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Upload Activity */}
        <div className="lg:col-span-2">
          <Card className="h-full">
            <CardHeader>
              <CardTitle>Upload Activity</CardTitle>
              <span className="text-xs text-text-muted">Last 14 days</span>
            </CardHeader>
            {loadingDaily ? (
              <div className="h-48 skeleton rounded-lg" />
            ) : (
              <ActivityChart data={dailyData ?? FALLBACK_DAILY} />
            )}
          </Card>
        </div>

        {/* Storage Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Storage</CardTitle>
            <span className="text-xs text-text-muted">{storagePercent}% used</span>
          </CardHeader>
          <div className="space-y-3">
            <div>
              <div className="h-2 bg-bg-hover rounded-full overflow-hidden">
                <div
                  className="h-full bg-accent rounded-full transition-all duration-700"
                  style={{ width: `${storagePercent}%` }}
                />
              </div>
              <p className="text-xs text-text-muted mt-1">{s.storage_used_gb} GB of {s.storage_limit_gb} GB</p>
            </div>
            <div className="space-y-2 pt-2">
              {[
                { label: "Images", size: "1.2 GB", color: "bg-indigo-400" },
                { label: "Videos", size: "0.6 GB", color: "bg-blue-400" },
                { label: "Documents", size: "0.3 GB", color: "bg-green-400" },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${item.color}`} />
                    <span className="text-xs text-text-secondary">{item.label}</span>
                  </div>
                  <span className="text-xs text-text-muted">{item.size}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* Recent Jobs */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Jobs</CardTitle>
          <a href="/jobs" className="text-xs text-accent hover:text-accent-hover transition-colors">
            View all
          </a>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                {["Job", "Customer", "Status", "Priority", "Date"].map((h) => (
                  <th key={h} className="text-left text-xs font-medium text-text-muted pb-2 pr-4 first:pl-0">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loadingJobs
                ? Array.from({ length: 4 }).map((_, i) => (
                    <tr key={i}>
                      {Array.from({ length: 5 }).map((_, j) => (
                        <td key={j} className="py-3 pr-4">
                          <div className="skeleton h-3 w-24 rounded" />
                        </td>
                      ))}
                    </tr>
                  ))
                : recentJobs.map((job) => (
                    <tr key={job.id} className="hover:bg-bg-hover/50 transition-colors">
                      <td className="py-2.5 pr-4">
                        <a href={`/jobs/${job.id}`} className="text-sm text-text-primary hover:text-accent transition-colors">
                          {job.title}
                        </a>
                      </td>
                      <td className="py-2.5 pr-4 text-sm text-text-secondary">{job.customer_name}</td>
                      <td className="py-2.5 pr-4">
                        <Badge label={job.status} type="status" />
                      </td>
                      <td className="py-2.5 pr-4">
                        <Badge label={job.priority} type="status" />
                      </td>
                      <td className="py-2.5 text-xs text-text-muted">{formatDate(job.created_at)}</td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "New Job", href: "/jobs", icon: Briefcase, color: "text-indigo-400 bg-indigo-400/10" },
          { label: "Upload Files", href: "/upload", icon: Upload, color: "text-green-400 bg-green-400/10" },
          { label: "View Reports", href: "/reports", icon: Activity, color: "text-blue-400 bg-blue-400/10" },
          { label: "QA Review", href: "/jobs?status=qa_review", icon: CheckSquare, color: "text-amber-400 bg-amber-400/10" },
        ].map(({ label, href, icon: Icon, color }) => (
          <a
            key={label}
            href={href}
            className="flex items-center gap-3 p-3 bg-bg-surface border border-border rounded-xl hover:bg-bg-elevated hover:border-accent/30 transition-all duration-200 group"
          >
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${color}`}>
              <Icon size={15} />
            </div>
            <span className="text-sm font-medium text-text-secondary group-hover:text-text-primary transition-colors">{label}</span>
          </a>
        ))}
      </div>
    </div>
  );
}
