"use client";
import { useState, useCallback, useRef } from "react";
import { Upload, X, CheckCircle, AlertCircle, File, Image, Video, Plus } from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { cn, formatBytes } from "@/lib/utils";
import { api } from "@/lib/api";
import toast from "react-hot-toast";

interface QueueFile {
  id: string;
  file: File;
  status: "queued" | "uploading" | "done" | "error";
  progress: number;
  error?: string;
}

function getFileIcon(type: string) {
  if (type.startsWith("image/")) return <Image size={16} className="text-blue-400" />;
  if (type.startsWith("video/")) return <Video size={16} className="text-purple-400" />;
  return <File size={16} className="text-gray-400" />;
}

export default function UploadPage() {
  const [queue, setQueue] = useState<QueueFile[]>([]);
  const [dragging, setDragging] = useState(false);
  const [jobId, setJobId] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = (files: FileList | File[]) => {
    const newItems: QueueFile[] = Array.from(files).map((file) => ({
      id: `${file.name}-${file.size}-${Date.now()}`,
      file,
      status: "queued",
      progress: 0,
    }));
    setQueue((q) => [...q, ...newItems]);
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files) addFiles(e.dataTransfer.files);
  }, []);

  const removeFile = (id: string) => {
    setQueue((q) => q.filter((f) => f.id !== id));
  };

  const uploadFile = async (item: QueueFile) => {
    setQueue((q) =>
      q.map((f) => (f.id === item.id ? { ...f, status: "uploading", progress: 0 } : f))
    );

    const formData = new FormData();
    formData.append("file", item.file);
    if (jobId) formData.append("job_id", jobId);

    try {
      await api.post("/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (ev) => {
          const pct = Math.round(((ev.loaded ?? 0) / (ev.total ?? 1)) * 100);
          setQueue((q) =>
            q.map((f) => (f.id === item.id ? { ...f, progress: pct } : f))
          );
        },
      });
      setQueue((q) =>
        q.map((f) => (f.id === item.id ? { ...f, status: "done", progress: 100 } : f))
      );
    } catch {
      setQueue((q) =>
        q.map((f) => (f.id === item.id ? { ...f, status: "error", error: "Upload failed" } : f))
      );
    }
  };

  const uploadAll = async () => {
    const pending = queue.filter((f) => f.status === "queued");
    if (!pending.length) {
      toast("No files to upload");
      return;
    }
    toast.success(`Uploading ${pending.length} files…`);
    for (const item of pending) {
      await uploadFile(item);
    }
    toast.success("All uploads complete!");
  };

  const clearDone = () => {
    setQueue((q) => q.filter((f) => f.status !== "done"));
  };

  const queued = queue.filter((f) => f.status === "queued").length;
  const done = queue.filter((f) => f.status === "done").length;
  const errored = queue.filter((f) => f.status === "error").length;

  return (
    <div className="space-y-5 fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-text-primary">Upload</h1>
          <p className="text-sm text-text-secondary mt-0.5">Drag and drop files to upload</p>
        </div>
        <div className="flex items-center gap-2">
          {done > 0 && (
            <Button variant="ghost" size="sm" onClick={clearDone}>
              Clear done ({done})
            </Button>
          )}
          <Button
            size="sm"
            icon={<Upload size={13} />}
            onClick={uploadAll}
            disabled={queued === 0}
          >
            Upload all ({queued})
          </Button>
        </div>
      </div>

      {/* Job ID input */}
      <Card className="p-4">
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <label className="text-xs font-medium text-text-secondary block mb-1.5">
              Job ID (optional)
            </label>
            <input
              value={jobId}
              onChange={(e) => setJobId(e.target.value)}
              placeholder="Associate with a job ID…"
              className="w-full bg-bg-elevated border border-border rounded-lg px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent transition-all"
            />
          </div>
          <div className="flex gap-4 text-center">
            <div>
              <p className="text-lg font-bold text-text-primary">{queued}</p>
              <p className="text-xs text-text-muted">Queued</p>
            </div>
            <div>
              <p className="text-lg font-bold text-green-400">{done}</p>
              <p className="text-xs text-text-muted">Done</p>
            </div>
            <div>
              <p className="text-lg font-bold text-red-400">{errored}</p>
              <p className="text-xs text-text-muted">Failed</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Drop Zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        className={cn(
          "border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all duration-200",
          dragging
            ? "border-accent bg-accent/5"
            : "border-border hover:border-accent/40 hover:bg-bg-elevated"
        )}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => e.target.files && addFiles(e.target.files)}
          accept="image/*,video/*,.pdf,.docx,.xlsx"
        />
        <Upload size={32} className={cn("mx-auto mb-3", dragging ? "text-accent" : "text-text-muted")} />
        <p className="text-sm font-medium text-text-primary mb-1">
          {dragging ? "Drop files here" : "Drop files or click to browse"}
        </p>
        <p className="text-xs text-text-muted">
          Supports images, videos, PDF, and documents
        </p>
      </div>

      {/* Queue */}
      {queue.length > 0 && (
        <Card className="p-0 overflow-hidden">
          <div className="px-4 py-3 border-b border-border flex items-center justify-between">
            <h3 className="text-sm font-semibold text-text-primary">Upload Queue</h3>
            <Button
              variant="ghost"
              size="sm"
              icon={<Plus size={12} />}
              onClick={() => inputRef.current?.click()}
            >
              Add more
            </Button>
          </div>
          <div className="divide-y divide-border max-h-96 overflow-y-auto">
            {queue.map((item) => (
              <div key={item.id} className="flex items-center gap-3 px-4 py-3">
                <div className="flex-shrink-0">{getFileIcon(item.file.type)}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm text-text-primary truncate pr-4">{item.file.name}</p>
                    <span className="text-xs text-text-muted flex-shrink-0">{formatBytes(item.file.size)}</span>
                  </div>
                  {item.status === "uploading" && (
                    <div className="h-1 bg-bg-hover rounded-full overflow-hidden">
                      <div
                        className="h-full bg-accent rounded-full transition-all duration-150"
                        style={{ width: `${item.progress}%` }}
                      />
                    </div>
                  )}
                  {item.status === "error" && (
                    <p className="text-xs text-red-400">{item.error}</p>
                  )}
                  {item.status === "queued" && (
                    <p className="text-xs text-text-muted">Queued</p>
                  )}
                  {item.status === "done" && (
                    <p className="text-xs text-green-400">Uploaded successfully</p>
                  )}
                </div>
                <div className="flex-shrink-0">
                  {item.status === "done" && <CheckCircle size={15} className="text-green-400" />}
                  {item.status === "error" && <AlertCircle size={15} className="text-red-400" />}
                  {item.status === "queued" && (
                    <button
                      onClick={() => removeFile(item.id)}
                      className="text-text-muted hover:text-red-400 transition-colors"
                    >
                      <X size={15} />
                    </button>
                  )}
                  {item.status === "uploading" && (
                    <span className="text-xs text-accent font-mono">{item.progress}%</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
