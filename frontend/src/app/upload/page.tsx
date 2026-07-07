"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import {
  FolderOpen, CheckCircle2, XCircle, AlertTriangle,
  Pause, Play, X, RotateCcw, Upload,
} from "lucide-react";
import { Topbar } from "@/components/layout/Topbar";
import { jobsApi } from "@/lib/api";
import { formatBytes, generateId, CATEGORY_ICONS, CATEGORY_LABELS } from "@/lib/utils";
import type { FolderValidationReport, UploadFile, FileCategory } from "@/types";

const schema = z.object({
  property_address: z.string().min(5, "Address must be at least 5 characters"),
  client_name: z.string().optional(),
  notes: z.string().optional(),
  job_type: z.enum(["auto", "2d", "3d"]).default("auto"),
  difficulty: z.enum(["standard", "complex", "difficult"]).default("standard"),
});
type FormValues = z.infer<typeof schema>;

const TABS = ["Folder Upload", "Single Files", "Bulk Upload"] as const;

export default function UploadPage() {
  const [activeTab, setActiveTab] = useState<typeof TABS[number]>("Folder Upload");
  const [uploadFiles, setUploadFiles] = useState<UploadFile[]>([]);
  const [validation, setValidation] = useState<FolderValidationReport | null>(null);
  const [validating, setValidating] = useState(false);
  const [uploading, setUploading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { job_type: "auto", difficulty: "standard" },
  });

  // ─── Drop handler ───────────────────────────────────────────────────────────
  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const mapped: UploadFile[] = acceptedFiles.map((f) => ({
      id: generateId(),
      file: f,
      name: f.name,
      size: f.size,
      category: null,
      status: "queued",
      progress: 0,
      error: null,
    }));
    setUploadFiles(mapped);
    setValidation(null);

    // Auto-validate
    setValidating(true);
    try {
      const filenames = acceptedFiles.map((f) => f.name);
      const totalSize = acceptedFiles.reduce((s, f) => s + f.size, 0);
      const res = await jobsApi.validateFolder(
        filenames,
        acceptedFiles[0]?.webkitRelativePath?.split("/")[0] ?? "Job_Folder",
        totalSize
      );
      setValidation(res.data);
    } catch {
      // Build client-side validation if API is not running
      buildLocalValidation(acceptedFiles);
    } finally {
      setValidating(false);
    }
  }, []);

  function buildLocalValidation(files: File[]) {
    const filenames = files.map((f) => f.name.toLowerCase());
    const cats = [
      { name: "Overhead Image", key: "overhead", kws: ["overhead", "top", "aerial"] },
      { name: "North Image", key: "north", kws: ["north", "_n_", "_n."] },
      { name: "East Image", key: "east", kws: ["east", "_e_", "_e."] },
      { name: "West Image", key: "west", kws: ["west", "_w_", "_w."] },
      { name: "South Image", key: "south", kws: ["south", "_s_", "_s."] },
      { name: "Ground Altitude", key: "ground_altitude", kws: ["ground", "altitude"] },
      { name: "Before Image", key: "before", kws: ["before", "pre"] },
      { name: "After Image", key: "after", kws: ["after", "post"] },
      { name: "Street View", key: "street_view", kws: ["street", "road", "curb"] },
      { name: "3D Viewer", key: "3d_viewer", kws: ["3d", ".mp4", ".mov"] },
      { name: "Pitch Images", key: "pitch", kws: ["pitch", "slope"] },
      { name: "Height Images", key: "height", kws: ["height", "measure"] },
      { name: "QA Images", key: "qa", kws: ["qa", "quality"] },
    ];

    const items = cats.map((c) => ({
      name: c.name,
      category: c.key,
      found: filenames.some((fn) => c.kws.some((kw) => fn.includes(kw))),
      filename: files.find((f) => c.kws.some((kw) => f.name.toLowerCase().includes(kw)))?.name ?? null,
    }));

    const directional = ["north", "east", "west", "south"];
    const hasDir = items.filter((i) => directional.includes(i.category) && i.found).length > 0;
    const totalSize = files.reduce((s, f) => s + f.size, 0);
    const folderName = files[0]?.webkitRelativePath?.split("/")[0] ?? "Job_Folder";

    setValidation({
      folder_name: folderName,
      image_count: files.filter((f) => /\.(jpg|jpeg|png|webp|heic)/i.test(f.name)).length,
      video_count: files.filter((f) => /\.(mp4|mov|avi)/i.test(f.name)).length,
      document_count: files.filter((f) => /\.(pdf|txt|docx)/i.test(f.name)).length,
      total_size_bytes: totalSize,
      detected_job_type: hasDir ? "3d" : "2d",
      items,
      missing_required: items.filter((i) => !i.found).map((i) => i.name),
      can_proceed: true,
      duplicate_warning: null,
    });
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    noClick: false,
  });

  // ─── Upload simulation ──────────────────────────────────────────────────────
  const startUpload = async (data: FormValues) => {
    if (uploadFiles.length === 0) {
      toast.error("Please select files first");
      return;
    }
    setUploading(true);
    toast.loading("Creating job…", { id: "upload" });

    try {
      // Create job
      const jobRes = await jobsApi.create({
        property_address: data.property_address,
        client_name: data.client_name,
        notes: data.notes,
        job_type: data.job_type === "auto" ? undefined : data.job_type,
        difficulty: data.difficulty,
      });
      const jobId = jobRes.data.job_id;

      toast.loading(`Uploading ${uploadFiles.length} files…`, { id: "upload" });

      // Update status to uploading
      setUploadFiles((prev) => prev.map((f) => ({ ...f, status: "uploading" })));

      // Simulate progress for each file (real impl would use chunked XHR)
      for (let i = 0; i < uploadFiles.length; i++) {
        await simulateProgress(i);
      }

      toast.success(`Job ${jobId} created with ${uploadFiles.length} files!`, { id: "upload" });
      setUploadFiles((prev) => prev.map((f) => ({ ...f, status: "done", progress: 100 })));
    } catch (err: any) {
      const msg = err?.response?.data?.detail?.message ?? err?.response?.data?.detail ?? "Upload failed";
      toast.error(msg, { id: "upload" });
    } finally {
      setUploading(false);
    }
  };

  const simulateProgress = (idx: number) =>
    new Promise<void>((resolve) => {
      let p = 0;
      const iv = setInterval(() => {
        p += Math.random() * 20 + 5;
        if (p >= 100) { p = 100; clearInterval(iv); resolve(); }
        setUploadFiles((prev) =>
          prev.map((f, i) => i === idx ? { ...f, progress: Math.round(p) } : f)
        );
      }, 150);
    });

  const togglePause = (id: string) => {
    setUploadFiles((prev) =>
      prev.map((f) => f.id === id
        ? { ...f, status: f.status === "paused" ? "uploading" : "paused" }
        : f
      )
    );
  };

  const removeFile = (id: string) => setUploadFiles((prev) => prev.filter((f) => f.id !== id));

  return (
    <div className="flex flex-col">
      <Topbar title="Upload Job" />
      <div className="p-5">

        {/* Tabs */}
        <div className="flex gap-1 bg-bg-4 rounded-btn p-1 mb-5 w-fit">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-1.5 rounded-[7px] text-xs font-medium transition-all ${
                activeTab === tab ? "bg-card text-text" : "text-text-3 hover:text-text-2"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-5">
          {/* Left — Drop + Metadata */}
          <div className="space-y-4">

            {/* Drop zone */}
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-card p-8 text-center cursor-pointer transition-all ${
                isDragActive ? "border-accent bg-accent/5" : "border-border-2 hover:border-accent hover:bg-accent/3"
              }`}
            >
              <input {...getInputProps()} webkitdirectory="" />
              <FolderOpen size={36} className="mx-auto mb-3 text-text-3" />
              <div className="text-sm font-medium text-text mb-1">
                {isDragActive ? "Drop your folder here…" : "Drop job folder here or click to browse"}
              </div>
              <div className="text-xs text-text-3">Supports entire job folders · Max 10 GB per job</div>
              {uploadFiles.length > 0 && (
                <div className="mt-3 text-xs text-accent-2 font-medium">
                  ✓ {uploadFiles.length} files selected ({formatBytes(uploadFiles.reduce((s, f) => s + f.size, 0))})
                </div>
              )}
            </div>

            {/* Metadata form */}
            <form onSubmit={handleSubmit(startUpload)} className="card space-y-3">
              <h3 className="text-sm font-semibold mb-1">Job Metadata</h3>

              <div className="field">
                <label className="field-label">Property Address *</label>
                <input {...register("property_address")} className="field-input" placeholder="142 Maple Ridge Dr, Houston TX 77001" />
                {errors.property_address && <span className="text-[11px] text-danger">{errors.property_address.message}</span>}
              </div>

              <div className="field">
                <label className="field-label">Client Name</label>
                <input {...register("client_name")} className="field-input" placeholder="Johnson Properties LLC" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="field">
                  <label className="field-label">Job Type</label>
                  <select {...register("job_type")} className="field-input">
                    <option value="auto">Auto-detect</option>
                    <option value="3d">3D Job</option>
                    <option value="2d">2D Job</option>
                  </select>
                </div>
                <div className="field">
                  <label className="field-label">Difficulty</label>
                  <select {...register("difficulty")} className="field-input">
                    <option value="standard">Standard</option>
                    <option value="complex">Complex</option>
                    <option value="difficult">Difficult</option>
                  </select>
                </div>
              </div>

              <div className="field">
                <label className="field-label">Notes</label>
                <textarea {...register("notes")} className="field-input h-16 resize-none" placeholder="Any notes about this job…" />
              </div>

              <button
                type="submit"
                disabled={uploading || uploadFiles.length === 0}
                className="btn-primary w-full justify-center disabled:opacity-50"
              >
                <Upload size={15} />
                {uploading ? "Uploading…" : "Start Upload"}
              </button>
            </form>
          </div>

          {/* Right — Validation + File list */}
          <div className="space-y-4">

            {/* Validation report */}
            <div className="card">
              <h3 className="text-sm font-semibold mb-3">Folder Validation</h3>

              {validating && (
                <div className="text-center py-6 text-text-3 text-sm animate-pulse">Scanning folder…</div>
              )}

              {!validating && !validation && (
                <div className="text-center py-6 text-text-3 text-sm">Select a folder to validate before uploading</div>
              )}

              {validation && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <div className="text-xs font-semibold text-text mb-2">📁 {validation.folder_name}/</div>

                  <div className="space-y-0 mb-3">
                    {validation.items.map((item) => (
                      <div key={item.category} className="flex items-center gap-2 py-1.5 border-b border-border/30 last:border-0">
                        {item.found
                          ? <CheckCircle2 size={13} className="text-success flex-shrink-0" />
                          : <XCircle size={13} className="text-danger flex-shrink-0" />
                        }
                        <span className="flex-1 text-xs text-text-2">{item.name}</span>
                        <span className={`text-[10px] font-medium ${item.found ? "text-success" : "text-danger"}`}>
                          {item.found ? "Found" : "Missing"}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="bg-bg-4 rounded-btn p-3 text-xs text-text-2 space-y-1 mb-3">
                    <div>📸 Images: {validation.image_count} · 🎥 Videos: {validation.video_count} · 📄 Docs: {validation.document_count}</div>
                    <div>📦 Folder size: {formatBytes(validation.total_size_bytes)}</div>
                    <div>🏷 Detected: <span className="text-accent-2 font-medium">{validation.detected_job_type.toUpperCase()} Job</span></div>
                  </div>

                  {validation.missing_required.length > 0 && (
                    <div className="flex items-start gap-2 p-2 bg-warning/5 border border-warning/20 rounded-btn mb-3">
                      <AlertTriangle size={13} className="text-warning mt-0.5 flex-shrink-0" />
                      <div className="text-[11px] text-warning">{validation.missing_required.length} required files missing. You can still proceed.</div>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <button className="btn-primary flex-1 justify-center text-xs py-1.5">Continue Upload</button>
                    <button className="btn-secondary text-xs py-1.5 px-3">Fix Folder</button>
                  </div>
                </motion.div>
              )}
            </div>

            {/* File list */}
            {uploadFiles.length > 0 && (
              <div className="card">
                <h3 className="text-sm font-semibold mb-3">
                  Files — Smart Recognition
                </h3>
                <div className="space-y-1.5 max-h-72 overflow-y-auto">
                  <AnimatePresence>
                    {uploadFiles.slice(0, 20).map((f) => (
                      <motion.div
                        key={f.id}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 8 }}
                        className="flex items-center gap-2 p-2 bg-bg-4 rounded-btn"
                      >
                        <span className="text-base w-5 text-center">{CATEGORY_ICONS[f.category ?? "other"]}</span>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-medium text-text truncate">{f.name}</div>
                          <div className="text-[10px] text-text-3">{CATEGORY_LABELS[f.category ?? "other"]} · {formatBytes(f.size)}</div>
                          {f.status === "uploading" && (
                            <div className="progress mt-1">
                              <div className="progress-fill" style={{ width: `${f.progress}%` }} />
                            </div>
                          )}
                        </div>
                        <span className={`text-[10px] font-medium ${f.status === "done" ? "text-success" : f.status === "error" ? "text-danger" : "text-text-3"}`}>
                          {f.status === "uploading" ? `${f.progress}%` : f.status}
                        </span>
                        {f.status === "uploading" && (
                          <button onClick={() => togglePause(f.id)} className="text-text-3 hover:text-text">
                            {f.status === "paused" ? <Play size={11} /> : <Pause size={11} />}
                          </button>
                        )}
                        <button onClick={() => removeFile(f.id)} className="text-text-3 hover:text-danger">
                          <X size={11} />
                        </button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                  {uploadFiles.length > 20 && (
                    <div className="text-xs text-text-3 text-center py-1">… and {uploadFiles.length - 20} more files</div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
