"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { useState, useRef } from "react";
import { useParams } from "next/navigation";
import { Download, Edit, CheckSquare, MessageSquare, Star, ArrowLeft, Upload } from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Topbar } from "@/components/layout/Topbar";
import { NewsLayout } from "@/components/jobs/NewsLayout";
import { jobsApi } from "@/lib/api";
import { formatBytes, formatDateTime, formatRelative, CATEGORY_LABELS, CATEGORY_ICONS } from "@/lib/utils";
import type { Job, Comment, JobAvailability } from "@/types";

// Mock job for demo
const MOCK_JOB: Job = {
  id: 1,
  job_id: "RF-2401",
  property_address: "142 Maple Ridge Dr, Houston TX 77001",
  client_name: "Johnson Properties LLC",
  notes: "Complex hip roof with multiple valleys. South-facing slope has storm damage.",
  tags: "houston,storm-damage,hip-roof",
  job_type: "3d",
  difficulty: "complex",
  qa_status: "approved",
  image_count: 18,
  video_count: 2,
  document_count: 1,
  folder_size_bytes: 1932735283,
  availability: {
    overhead: true, north: true, east: true, west: true, south: false,
    street_view: true, ground_altitude: true, before: true, after: true,
    roof_under: true, viewer_3d: true, pitch: true, height: true, qa: true,
  },
  uploader_id: 1,
  uploader_name: "Sarah K.",
  created_at: new Date(Date.now() - 7200000).toISOString(),
  updated_at: new Date(Date.now() - 3600000).toISOString(),
};

const MOCK_COMMENTS: Comment[] = [
  {
    id: 1, body: "Great quality overhead shot. South image is missing — field team needs to submit.", author_id: 1,
    author_name: "Sarah K.", author_avatar: null, parent_id: null,
    created_at: new Date(Date.now() - 7200000).toISOString(), updated_at: new Date(Date.now() - 7200000).toISOString(), replies: [],
  },
  {
    id: 2, body: "Pitch angles look correct per the spec sheet. 3D video covers the missing south view area.", author_id: 2,
    author_name: "Marcus J.", author_avatar: null, parent_id: null,
    created_at: new Date(Date.now() - 3600000).toISOString(), updated_at: new Date(Date.now() - 3600000).toISOString(), replies: [],
  },
];

const AVAIL_ROWS = [
  ["overhead", "north", "east", "west", "south", "street_view", "ground_altitude"],
  ["before", "after", "roof_under", "viewer_3d", "pitch", "height", "qa"],
] as const;

export default function JobDetailPage() {
  const params = useParams();
  const jobId = params?.jobId as string ?? "RF-2401";
  const qc = useQueryClient();
  const [comment, setComment] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("overhead");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { data: job = MOCK_JOB } = useQuery<Job>({
    queryKey: ["job", jobId],
    queryFn: () => jobsApi.get(jobId).then((r) => r.data),
    placeholderData: MOCK_JOB,
  });

  const { data: comments = MOCK_COMMENTS } = useQuery<Comment[]>({
    queryKey: ["comments", jobId],
    queryFn: () => jobsApi.getComments(jobId).then((r) => r.data),
    placeholderData: MOCK_COMMENTS,
  });

  const addComment = useMutation({
    mutationFn: (body: string) => jobsApi.addComment(jobId, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["comments", jobId] });
      setComment("");
      toast.success("Comment added");
    },
  });
  const uploadMutation = useMutation({
    mutationFn: (files: File[]) => {
      console.log("Starting upload:", files);

      return jobsApi.uploadFiles(
        jobId,
        files,
        selectedCategory
      );
    },

  onSuccess: () => {
    console.log("Upload success");
    toast.success("Files uploaded successfully");
    qc.invalidateQueries({ queryKey: ["job", jobId] });
  },

  onError: (error) => {
    console.error("Upload error:", error);
    toast.error("Upload failed");
  },
});

const handleUpload = (
  e: React.ChangeEvent<HTMLInputElement>
) => {
  console.log("handleUpload fired");

  if (!e.target.files?.length) {
    console.log("No files selected");
    return;
  }

  console.log("Selected files:", e.target.files);

  uploadMutation.mutate(Array.from(e.target.files));
};
return (
    <div className="flex flex-col">
      <Topbar title="Job Detail" />
      <div className="p-5 space-y-4">

        {/* Header */}
        <div className="card">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <Link href="/jobs" className="text-text-3 hover:text-text">
                  <ArrowLeft size={15} />
                </Link>
                <span className={`badge badge-${job.job_type}`}>{job.job_type.toUpperCase()} JOB</span>
                <span className={`badge badge-${job.qa_status}`}>QA {job.qa_status}</span>
                <span className="text-[11px] text-text-3 font-mono">{job.job_id}</span>
                <span className={`badge ${job.difficulty === "difficult" ? "badge-rejected" : job.difficulty === "complex" ? "badge-pending" : "badge-user"}`}>
                  {job.difficulty}
                </span>
              </div>
              <h1 className="text-xl font-bold mb-1">{job.property_address}</h1>
              <p className="text-sm text-text-2">
                Uploaded by {job.uploader_name} · {formatDateTime(job.created_at)} · {job.image_count} images · {job.video_count} videos · {formatBytes(job.folder_size_bytes)}
              </p>
              {job.client_name && <p className="text-xs text-text-3 mt-1">Client: {job.client_name}</p>}
            </div>
            <div className="flex gap-2">

              <input
                ref={fileInputRef}
                type="file"
                multiple
                hidden
                onChange={handleUpload}
              />

              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("overhead");
                  fileInputRef.current?.click();
                }}
                className="btn-primary text-xs py-1.5"
              >
                <Upload size={13} /> Upload
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("north");
                  fileInputRef.current?.click();
                }}
                className="btn-secondary text-xs py-1.5"
              >
                Upload North
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("south");
                  fileInputRef.current?.click();
                }}
                className="btn-secondary text-xs py-1.5"
              >
                Upload South
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("east");
                  fileInputRef.current?.click();
                }}
                className="btn-secondary text-xs py-1.5"
              >
                Upload East
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("west");
                  fileInputRef.current?.click();
                }}
                className="btn-secondary text-xs py-1.5"
              >
                Upload West
              </button>

              <button
                type="button"
                className="btn-secondary text-xs py-1.5"
              >
                <Edit size={13} /> Edit
              </button>

              <button
                type="button"
                className="btn-secondary text-xs py-1.5"
              >
                <Download size={13} /> Download
              </button>

              <button
                type="button"
                className="btn-secondary text-xs py-1.5"
              >
                <Star size={13} /> Favorite
              </button>

              <button
                type="button"
                className="btn-primary text-xs py-1.5"
              >
                <CheckSquare size={13} /> Approve QA
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("before");
                  fileInputRef.current?.click();
                }}
                className="btn-secondary text-xs py-1.5"
              >
                Upload Before
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("after");
                  fileInputRef.current?.click();
                }}
                className="btn-secondary text-xs py-1.5"
              >
                Upload After
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("3d_viewer");
                  fileInputRef.current?.click();
                }}
                className="btn-secondary text-xs py-1.5"
              >
                Upload 3D View
              </button>

            </div>
            </div>
            </div>
        {/* NEWS Layout + Job Summary */}
        <div className="grid grid-cols-3 gap-4">
          <div className="col-span-2 card">
            <NewsLayout
              availability={job.availability}
              files={job.files}
              jobId={job.job_id}
            />
          </div>
          <div className="card space-y-4">
            <div>
              <h3 className="text-sm font-semibold mb-2">Job Summary</h3>
              {[
                ["Type", job.job_type.toUpperCase()],
                ["Images", `${job.image_count} total`],
                ["Videos", `${job.video_count} total`],
                ["Docs", `${job.document_count} total`],
                ["Size", formatBytes(job.folder_size_bytes)],
                ["Uploader", job.uploader_name],
                ["Date", formatDateTime(job.created_at)],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between text-xs py-1.5 border-b border-border/30 last:border-0">
                  <span className="text-text-3">{k}</span>
                  <span className="text-text font-medium">{v}</span>
                </div>
              ))}
            </div>
            <div>
              <div className="text-[11px] text-text-3 uppercase tracking-wider mb-2">Available Resources</div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                {Object.entries(job.availability).map(([key, val]) => (
                  <div key={key} className="flex items-center justify-between text-xs py-0.5">
                    <span className="text-text-2 truncate">{CATEGORY_LABELS[key] ?? key}</span>
                    <span className={val ? "text-success" : "text-danger"}>{val ? "✓" : "✗"}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 3D Viewer + Before/After */}
        <div className="grid grid-cols-2 gap-4">
          <div className="card">
            <h3 className="text-sm font-semibold mb-3">3D Viewer</h3>
            {job.availability.viewer_3d ? (
              <div className="bg-bg-4 rounded-btn p-6 text-center border border-border">
                <div className="text-4xl mb-3">▶</div>
                <div className="text-sm font-medium mb-1">3D Viewer Available</div>
                <div className="text-xs text-text-3 mb-4">Duration: 2:34 · Uploaded {formatDateTime(job.created_at)}</div>
                <div className="flex gap-2 justify-center">
                  <button className="btn-primary text-xs py-1.5">▶ Play</button>
                  <button className="btn-secondary text-xs py-1.5">⛶ Fullscreen</button>
                  <button className="btn-secondary text-xs py-1.5"><Download size={13} /></button>
                </div>
              </div>
            ) : (
              <div className="bg-bg-4 rounded-btn p-6 text-center border border-dashed border-border text-text-3 text-sm">
                No 3D Viewer Uploaded
              </div>
            )}
          </div>

          <div className="card">
            <h3 className="text-sm font-semibold mb-3">Before / After Comparison</h3>
            <div className="grid grid-cols-2 gap-3 mb-3">
              {["Before", "After"].map((label) => (
                <div key={label} className="bg-bg-4 rounded-btn p-4 text-center border border-border">
                  <div className="text-2xl mb-2">{label === "Before" ? "📷" : "🖼"}</div>
                  <div className="text-xs font-medium">{label}</div>
                  <div className="text-[10px] text-text-3 mb-2">{label === "Before" ? "Pre-installation" : "Post-completion"}</div>
                  <button className="btn-secondary text-[11px] py-1 px-2 w-full justify-center">View</button>
                </div>
              ))}
            </div>
            <button className="btn-primary w-full justify-center text-xs">⇌ Slider Comparison</button>
          </div>
        </div>

        {/* Notes */}
        {job.notes && (
          <div className="card">
            <h3 className="text-sm font-semibold mb-2">Notes</h3>
            <p className="text-sm text-text-2">{job.notes}</p>
          </div>
        )}

        {/* Comments */}
        <div className="card">
          <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
            <MessageSquare size={14} className="text-text-3" />
            Comments ({comments.length})
          </h3>
          <div className="space-y-3 mb-4">
            {comments.map((c) => (
              <motion.div key={c.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3 p-3 bg-bg-4 rounded-btn">
                <div className="w-8 h-8 rounded-full bg-accent-3 text-white flex items-center justify-center text-xs font-bold flex-shrink-0">
                  {c.author_name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <div className="text-xs mb-1">
                    <span className="font-semibold text-text">{c.author_name}</span>
                    <span className="text-text-3 ml-2">{formatRelative(c.created_at)}</span>
                  </div>
                  <div className="text-sm text-text-2">{c.body}</div>
                </div>
              </motion.div>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && comment.trim()) addComment.mutate(comment); }}
              placeholder="Add a comment…"
              className="field-input flex-1"
            />
            <button
              onClick={() => comment.trim() && addComment.mutate(comment)}
              disabled={!comment.trim() || addComment.isPending}
              className="btn-primary disabled:opacity-50"
            >
              Send
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
