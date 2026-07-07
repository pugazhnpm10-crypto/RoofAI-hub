"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { Search, SlidersHorizontal } from "lucide-react";
import { Topbar } from "@/components/layout/Topbar";
import { jobsApi } from "@/lib/api";
import { formatBytes, formatRelative } from "@/lib/utils";
import type { Job } from "@/types";

const FILTERS = [
  { label: "All", value: "" },
  { label: "3D Jobs", value: "3d" },
  { label: "2D Jobs", value: "2d" },
  { label: "QA Pending", value: "qa_pending" },
  { label: "Has Video", value: "has_video" },
  { label: "Missing Files", value: "missing_files" },
  { label: "My Uploads", value: "mine" },
];

// Mock data
const MOCK: Job[] = [
  { id: 1, job_id: "RF-2401", property_address: "142 Maple Ridge Dr, Houston TX", client_name: null, notes: null, tags: null, job_type: "3d", difficulty: "complex", qa_status: "approved", image_count: 18, video_count: 2, document_count: 1, folder_size_bytes: 1932735283, availability: { overhead: true, north: true, east: true, west: true, south: false, street_view: true, ground_altitude: true, before: true, after: true, roof_under: true, viewer_3d: true, pitch: true, height: true, qa: true }, uploader_id: 1, uploader_name: "Sarah K.", created_at: new Date(Date.now() - 7200000).toISOString(), updated_at: new Date(Date.now() - 3600000).toISOString() },
  { id: 2, job_id: "RF-2400", property_address: "87 Sunview Blvd, Austin TX", client_name: null, notes: null, tags: null, job_type: "3d", difficulty: "standard", qa_status: "pending", image_count: 14, video_count: 1, document_count: 0, folder_size_bytes: 1288490189, availability: { overhead: true, north: true, east: true, west: true, south: true, street_view: false, ground_altitude: true, before: true, after: false, roof_under: false, viewer_3d: true, pitch: true, height: false, qa: false }, uploader_id: 2, uploader_name: "Marcus J.", created_at: new Date(Date.now() - 18000000).toISOString(), updated_at: new Date(Date.now() - 18000000).toISOString() },
  { id: 3, job_id: "RF-2399", property_address: "331 Pine Crest Ln, Dallas TX", client_name: null, notes: null, tags: null, job_type: "2d", difficulty: "standard", qa_status: "approved", image_count: 3, video_count: 0, document_count: 0, folder_size_bytes: 251658240, availability: { overhead: true, north: false, east: false, west: false, south: false, street_view: true, ground_altitude: false, before: true, after: true, roof_under: false, viewer_3d: false, pitch: false, height: false, qa: true }, uploader_id: 3, uploader_name: "Aisha P.", created_at: new Date(Date.now() - 86400000).toISOString(), updated_at: new Date(Date.now() - 86400000).toISOString() },
  { id: 4, job_id: "RF-2398", property_address: "56 Oak Valley Rd, San Antonio TX", client_name: null, notes: null, tags: null, job_type: "3d", difficulty: "difficult", qa_status: "approved", image_count: 21, video_count: 3, document_count: 2, folder_size_bytes: 2576980378, availability: { overhead: true, north: true, east: true, west: true, south: true, street_view: true, ground_altitude: true, before: true, after: true, roof_under: true, viewer_3d: true, pitch: true, height: true, qa: true }, uploader_id: 4, uploader_name: "Tom R.", created_at: new Date(Date.now() - 86400000).toISOString(), updated_at: new Date(Date.now() - 86400000).toISOString() },
  { id: 5, job_id: "RF-2397", property_address: "918 Cedar Glen Way, Plano TX", client_name: null, notes: null, tags: null, job_type: "2d", difficulty: "standard", qa_status: "pending", image_count: 4, video_count: 0, document_count: 0, folder_size_bytes: 398458368, availability: { overhead: true, north: false, east: false, west: false, south: false, street_view: true, ground_altitude: false, before: true, after: true, roof_under: false, viewer_3d: false, pitch: true, height: false, qa: false }, uploader_id: 1, uploader_name: "Sarah K.", created_at: new Date(Date.now() - 172800000).toISOString(), updated_at: new Date(Date.now() - 172800000).toISOString() },
  { id: 6, job_id: "RF-2396", property_address: "7 Lakewood Terrace, Frisco TX", client_name: null, notes: null, tags: null, job_type: "3d", difficulty: "complex", qa_status: "approved", image_count: 16, video_count: 2, document_count: 1, folder_size_bytes: 1717986918, availability: { overhead: true, north: true, east: true, west: true, south: true, street_view: true, ground_altitude: true, before: true, after: true, roof_under: false, viewer_3d: true, pitch: true, height: true, qa: true }, uploader_id: 2, uploader_name: "Marcus J.", created_at: new Date(Date.now() - 259200000).toISOString(), updated_at: new Date(Date.now() - 259200000).toISOString() },
];

export default function JobsPage() {
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [filter, setFilter] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ["jobs", { page, search, filter }],
    queryFn: () => jobsApi.list({
      page, per_page: 20, search: search || undefined,
      job_type: ["3d", "2d"].includes(filter) ? filter : undefined,
      has_video: filter === "has_video" ? true : undefined,
      missing_files: filter === "missing_files" ? true : undefined,
      only_mine: filter === "mine",
      qa_status: filter === "qa_pending" ? "pending" : undefined,
    }).then((r) => r.data),
    placeholderData: { items: MOCK, total: 247, page: 1, per_page: 20, pages: 13 },
  });

  const filtered = (data?.items ?? MOCK).filter((j: Job) =>
    search ? j.property_address.toLowerCase().includes(search.toLowerCase()) || j.job_id.toLowerCase().includes(search.toLowerCase()) : true
  );

  const missingCount = (j: Job) => Object.values(j.availability).filter((v) => !v).length;

  return (
    <div className="flex flex-col">
      <Topbar title="All Jobs" />
      <div className="p-5 space-y-4">

        {/* Search + filters */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2 bg-bg-4 border border-border rounded-btn px-3 py-1.5 flex-1 max-w-xs">
            <Search size={13} className="text-text-3" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search jobs, addresses, IDs…"
              className="bg-transparent border-0 text-sm outline-none w-full text-text placeholder-text-3"
            />
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {FILTERS.map((f) => (
              <button
                key={f.value}
                onClick={() => setFilter(f.value)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${
                  filter === f.value
                    ? "bg-accent/15 text-accent-2 border-accent/40"
                    : "border-border text-text-3 hover:text-text hover:border-border-2"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <div className="ml-auto text-xs text-text-3">{data?.total ?? 247} total</div>
        </div>

        {/* Table */}
        <div className="card p-0 overflow-hidden">
          <table className="data-table">
            <thead>
              <tr>
                <th className="pl-4">Job ID</th>
                <th>Address</th>
                <th>Type</th>
                <th>Images</th>
                <th>Videos</th>
                <th>Size</th>
                <th>Uploader</th>
                <th>QA</th>
                <th>Missing</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {isLoading
                ? Array.from({ length: 6 }).map((_, i) => (
                    <tr key={i}>
                      {Array.from({ length: 10 }).map((_, j) => (
                        <td key={j}><div className="h-3 bg-bg-4 rounded animate-pulse" /></td>
                      ))}
                    </tr>
                  ))
                : filtered.map((job: Job) => (
                    <motion.tr
                      key={job.job_id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="cursor-pointer"
                    >
                      <td className="pl-4">
                        <Link href={`/jobs/${job.job_id}`} className="font-mono text-xs text-accent-2 hover:underline">
                          {job.job_id}
                        </Link>
                      </td>
                      <td>
                        <Link href={`/jobs/${job.job_id}`} className="font-medium text-text text-[13px] hover:text-accent-2 transition-colors">
                          {job.property_address}
                        </Link>
                      </td>
                      <td><span className={`badge badge-${job.job_type}`}>{job.job_type.toUpperCase()}</span></td>
                      <td className="text-text-2">{job.image_count}</td>
                      <td className="text-text-2">{job.video_count}</td>
                      <td className="text-text-3 text-xs">{formatBytes(job.folder_size_bytes)}</td>
                      <td className="text-text-2 text-xs">{job.uploader_name}</td>
                      <td><span className={`badge badge-${job.qa_status}`}>{job.qa_status}</span></td>
                      <td>
                        {missingCount(job) > 0
                          ? <span className="text-xs text-warning">{missingCount(job)} missing</span>
                          : <span className="text-xs text-success">Complete</span>
                        }
                      </td>
                      <td className="text-text-3 text-xs">{formatRelative(job.created_at)}</td>
                    </motion.tr>
                  ))
              }
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {(data?.pages ?? 1) > 1 && (
          <div className="flex items-center justify-center gap-2">
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary text-xs py-1 px-3 disabled:opacity-40">← Prev</button>
            <span className="text-xs text-text-3">Page {page} of {data?.pages}</span>
            <button onClick={() => setPage((p) => p + 1)} disabled={page === (data?.pages ?? 1)} className="btn-secondary text-xs py-1 px-3 disabled:opacity-40">Next →</button>
          </div>
        )}

      </div>
    </div>
  );
}
