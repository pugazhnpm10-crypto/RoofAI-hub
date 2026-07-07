"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Star, FolderOpen } from "lucide-react";
import Link from "next/link";
import { Topbar } from "@/components/layout/Topbar";
import { formatBytes, formatRelative } from "@/lib/utils";
import type { Job } from "@/types";

const MOCK_FAVORITES: Job[] = [
  { id: 1, job_id: "RF-2401", property_address: "142 Maple Ridge Dr, Houston TX", client_name: "Johnson Properties", notes: null, tags: "houston,hip-roof", job_type: "3d", difficulty: "complex", qa_status: "approved", image_count: 18, video_count: 2, document_count: 1, folder_size_bytes: 1932735283, availability: { overhead: true, north: true, east: true, west: true, south: false, street_view: true, ground_altitude: true, before: true, after: true, roof_under: true, viewer_3d: true, pitch: true, height: true, qa: true }, uploader_id: 1, uploader_name: "Sarah K.", created_at: new Date(Date.now() - 7200000).toISOString(), updated_at: new Date(Date.now() - 3600000).toISOString() },
  { id: 4, job_id: "RF-2398", property_address: "56 Oak Valley Rd, San Antonio TX", client_name: null, notes: null, tags: "san-antonio,complex", job_type: "3d", difficulty: "difficult", qa_status: "approved", image_count: 21, video_count: 3, document_count: 2, folder_size_bytes: 2576980378, availability: { overhead: true, north: true, east: true, west: true, south: true, street_view: true, ground_altitude: true, before: true, after: true, roof_under: true, viewer_3d: true, pitch: true, height: true, qa: true }, uploader_id: 4, uploader_name: "Tom R.", created_at: new Date(Date.now() - 86400000).toISOString(), updated_at: new Date(Date.now() - 86400000).toISOString() },
];

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState<Job[]>(MOCK_FAVORITES);

  const unfavorite = (jobId: string) => {
    setFavorites((prev) => prev.filter((j) => j.job_id !== jobId));
  };

  return (
    <div className="flex flex-col">
      <Topbar title="Favorites" />
      <div className="p-5 space-y-4">

        {favorites.length === 0 ? (
          <div className="card text-center py-16">
            <Star size={32} className="mx-auto text-text-3 mb-3" />
            <div className="text-sm text-text-2 mb-1">No favorites yet</div>
            <div className="text-xs text-text-3">Star jobs to bookmark them here</div>
            <Link href="/jobs" className="btn-primary mt-4 inline-flex">
              <FolderOpen size={14} />
              Browse Jobs
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {favorites.map((job) => (
              <motion.div
                key={job.job_id}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                className="card hover:border-border-2 transition-colors"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className={`badge badge-${job.job_type}`}>{job.job_type.toUpperCase()}</span>
                    <span className="font-mono text-[11px] text-text-3">{job.job_id}</span>
                  </div>
                  <button onClick={() => unfavorite(job.job_id)} className="text-warning hover:text-text-3 transition-colors" title="Remove from favorites">
                    <Star size={15} fill="currentColor" />
                  </button>
                </div>

                <Link href={`/jobs/${job.job_id}`} className="block">
                  <h3 className="text-sm font-semibold text-text mb-1 hover:text-accent-2 transition-colors">
                    {job.property_address}
                  </h3>
                  {job.client_name && <div className="text-xs text-text-3 mb-3">{job.client_name}</div>}
                </Link>

                <div className="grid grid-cols-3 gap-2 mb-3">
                  {[
                    ["Images", job.image_count],
                    ["Videos", job.video_count],
                    ["Size", formatBytes(job.folder_size_bytes)],
                  ].map(([label, value]) => (
                    <div key={label as string} className="bg-bg-4 rounded-btn p-2 text-center">
                      <div className="text-xs font-medium text-text">{value}</div>
                      <div className="text-[10px] text-text-3">{label}</div>
                    </div>
                  ))}
                </div>

                {/* Availability pills */}
                <div className="flex flex-wrap gap-1 mb-3">
                  {Object.entries(job.availability)
                    .filter(([, v]) => v)
                    .slice(0, 6)
                    .map(([key]) => (
                      <span key={key} className="text-[10px] bg-success/10 text-success px-1.5 py-0.5 rounded font-medium">
                        ✓ {key.replace("_", " ")}
                      </span>
                    ))}
                  {Object.values(job.availability).filter((v) => !v).length > 0 && (
                    <span className="text-[10px] bg-danger/10 text-danger px-1.5 py-0.5 rounded font-medium">
                      {Object.values(job.availability).filter((v) => !v).length} missing
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between text-[11px] text-text-3">
                  <span>{job.uploader_name}</span>
                  <span>{formatRelative(job.created_at)}</span>
                  <span className={`badge badge-${job.qa_status}`}>{job.qa_status}</span>
                </div>
              </motion.div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
