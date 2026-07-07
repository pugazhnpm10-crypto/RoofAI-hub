"use client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus, Search, Filter, Download, RefreshCw, Briefcase } from "lucide-react";
import { jobsService, type JobFilters } from "@/services/jobs";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { formatDate, cn } from "@/lib/utils";
import toast from "react-hot-toast";

const STATUSES = ["", "pending", "in_progress", "qa_review", "completed", "archived"];
const PRIORITIES = ["", "low", "medium", "high", "urgent"];

export default function JobsPage() {
  const [filters, setFilters] = useState<JobFilters>({ page: 1, per_page: 15 });
  const [search, setSearch] = useState("");

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["jobs", filters],
    queryFn: () => jobsService.list(filters),
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setFilters((f) => ({ ...f, search, page: 1 }));
  };

  const setFilter = (key: keyof JobFilters, value: string) => {
    setFilters((f) => ({ ...f, [key]: value || undefined, page: 1 }));
  };

  const jobs = data?.items ?? [];
  const total = data?.total ?? 0;
  const totalPages = data?.pages ?? 1;

  return (
    <div className="space-y-5 fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-text-primary">Jobs</h1>
          <p className="text-sm text-text-secondary mt-0.5">{total} total jobs</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" icon={<RefreshCw size={13} />} onClick={() => refetch()}>
            Refresh
          </Button>
          <Button variant="secondary" size="sm" icon={<Download size={13} />}>
            Export
          </Button>
          <Button size="sm" icon={<Plus size={13} />}>
            New Job
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="p-3">
        <div className="flex flex-wrap items-center gap-3">
          <form onSubmit={handleSearch} className="flex gap-2 flex-1 min-w-48">
            <div className="relative flex-1">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search jobs…"
                className="w-full bg-bg-elevated border border-border rounded-lg pl-8 pr-3 py-1.5 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent transition-all"
              />
            </div>
            <Button type="submit" size="sm" variant="secondary">Search</Button>
          </form>

          <select
            onChange={(e) => setFilter("status", e.target.value)}
            className="bg-bg-elevated border border-border rounded-lg px-3 py-1.5 text-sm text-text-secondary focus:outline-none focus:ring-1 focus:ring-accent"
          >
            <option value="">All Statuses</option>
            {STATUSES.filter(Boolean).map((s) => (
              <option key={s} value={s}>{s.replace(/_/g, " ")}</option>
            ))}
          </select>

          <select
            onChange={(e) => setFilter("priority", e.target.value)}
            className="bg-bg-elevated border border-border rounded-lg px-3 py-1.5 text-sm text-text-secondary focus:outline-none focus:ring-1 focus:ring-accent"
          >
            <option value="">All Priorities</option>
            {PRIORITIES.filter(Boolean).map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>
      </Card>

      {/* Table */}
      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-bg-elevated">
                {["#", "Job Title", "Customer", "Address", "Status", "QA", "Priority", "Date", ""].map((h) => (
                  <th
                    key={h}
                    className="text-left text-xs font-medium text-text-muted py-2.5 px-4 whitespace-nowrap"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                <tr>
                  <td colSpan={9} className="px-4 py-3">
                    <TableSkeleton rows={8} />
                  </td>
                </tr>
              ) : jobs.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-16">
                    <Briefcase size={32} className="mx-auto text-text-muted mb-3 opacity-40" />
                    <p className="text-sm text-text-muted">No jobs found</p>
                    <p className="text-xs text-text-muted mt-1 opacity-60">Try adjusting your filters</p>
                  </td>
                </tr>
              ) : (
                jobs.map((job) => (
                  <tr
                    key={job.id}
                    className="hover:bg-bg-hover/50 transition-colors group"
                  >
                    <td className="py-3 px-4 text-xs text-text-muted font-mono">#{job.id}</td>
                    <td className="py-3 px-4">
                      <a
                        href={`/jobs/${job.id}`}
                        className="text-sm font-medium text-text-primary hover:text-accent transition-colors"
                      >
                        {job.title}
                      </a>
                    </td>
                    <td className="py-3 px-4 text-sm text-text-secondary">{job.customer_name}</td>
                    <td className="py-3 px-4 text-xs text-text-muted max-w-32 truncate">{job.address}</td>
                    <td className="py-3 px-4">
                      <Badge label={job.status} type="status" />
                    </td>
                    <td className="py-3 px-4">
                      <Badge label={job.qa_status} type="status" />
                    </td>
                    <td className="py-3 px-4">
                      <Badge label={job.priority} type="status" />
                    </td>
                    <td className="py-3 px-4 text-xs text-text-muted whitespace-nowrap">
                      {formatDate(job.created_at)}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        className="opacity-0 group-hover:opacity-100 text-xs text-accent hover:text-accent-hover transition-all"
                        onClick={() => toast.success("Opening job…")}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-border">
            <p className="text-xs text-text-muted">
              Page {filters.page} of {totalPages} &middot; {total} results
            </p>
            <div className="flex items-center gap-1">
              <button
                disabled={(filters.page ?? 1) <= 1}
                onClick={() => setFilters((f) => ({ ...f, page: (f.page ?? 1) - 1 }))}
                className="px-3 py-1 text-xs text-text-secondary bg-bg-elevated border border-border rounded-lg hover:bg-bg-hover disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                Prev
              </button>
              <button
                disabled={(filters.page ?? 1) >= totalPages}
                onClick={() => setFilters((f) => ({ ...f, page: (f.page ?? 1) + 1 }))}
                className="px-3 py-1 text-xs text-text-secondary bg-bg-elevated border border-border rounded-lg hover:bg-bg-hover disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
