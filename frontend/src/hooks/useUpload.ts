import { useState, useRef, useCallback } from "react";
import { generateId } from "@/lib/utils";
import type { UploadFile, UploadStatus } from "@/types";

const CHUNK_SIZE = 5 * 1024 * 1024; // 5 MB

interface UseUploadOptions {
  jobId: string;
  onComplete?: (file: UploadFile) => void;
  onError?: (file: UploadFile, error: string) => void;
}

export function useUpload({ jobId, onComplete, onError }: UseUploadOptions) {
  const [files, setFiles] = useState<UploadFile[]>([]);
  const abortControllers = useRef<Map<string, AbortController>>(new Map());
  const paused = useRef<Set<string>>(new Set());

  const addFiles = useCallback((newFiles: File[]) => {
    const mapped: UploadFile[] = newFiles.map((f) => ({
      id: generateId(),
      file: f,
      name: f.name,
      size: f.size,
      category: null,
      status: "queued" as UploadStatus,
      progress: 0,
      error: null,
    }));
    setFiles((prev) => [...prev, ...mapped]);
    return mapped;
  }, []);

  const updateFile = useCallback((id: string, patch: Partial<UploadFile>) => {
    setFiles((prev) => prev.map((f) => f.id === id ? { ...f, ...patch } : f));
  }, []);

  const uploadFile = useCallback(async (uploadFile: UploadFile) => {
    const { id, file } = uploadFile;
    const controller = new AbortController();
    abortControllers.current.set(id, controller);

    const totalChunks = Math.ceil(file.size / CHUNK_SIZE);
    updateFile(id, { status: "uploading" });

    try {
      for (let chunk = 0; chunk < totalChunks; chunk++) {
        // Check if paused
        while (paused.current.has(id)) {
          await new Promise((res) => setTimeout(res, 200));
        }
        if (controller.signal.aborted) return;

        const start = chunk * CHUNK_SIZE;
        const end = Math.min(start + CHUNK_SIZE, file.size);
        const blob = file.slice(start, end);

        const form = new FormData();
        form.append("chunk", blob, file.name);
        form.append("chunk_index", String(chunk));
        form.append("total_chunks", String(totalChunks));
        form.append("filename", file.name);

        await fetch(`/api/v1/jobs/${jobId}/upload-chunk`, {
          method: "POST",
          body: form,
          signal: controller.signal,
          headers: {
            Authorization: `Bearer ${localStorage.getItem("roofai_access") ?? ""}`,
          },
        });

        const progress = Math.round(((chunk + 1) / totalChunks) * 100);
        updateFile(id, { progress });
      }

      updateFile(id, { status: "done", progress: 100 });
      onComplete?.(uploadFile);
    } catch (err: any) {
      if (err.name === "AbortError") return;
      const msg = err.message ?? "Upload failed";
      updateFile(id, { status: "error", error: msg });
      onError?.(uploadFile, msg);
    } finally {
      abortControllers.current.delete(id);
    }
  }, [jobId, updateFile, onComplete, onError]);

  const startAll = useCallback(() => {
    setFiles((prev) => {
      prev.filter((f) => f.status === "queued").forEach((f) => uploadFile(f));
      return prev;
    });
  }, [uploadFile]);

  const pause = useCallback((id: string) => {
    paused.current.add(id);
    updateFile(id, { status: "paused" });
  }, [updateFile]);

  const resume = useCallback((id: string) => {
    paused.current.delete(id);
    updateFile(id, { status: "uploading" });
  }, [updateFile]);

  const cancel = useCallback((id: string) => {
    abortControllers.current.get(id)?.abort();
    paused.current.delete(id);
    setFiles((prev) => prev.filter((f) => f.id !== id));
  }, []);

  const retry = useCallback((id: string) => {
    const file = files.find((f) => f.id === id);
    if (file) {
      updateFile(id, { status: "queued", progress: 0, error: null });
      uploadFile({ ...file, status: "queued", progress: 0, error: null });
    }
  }, [files, updateFile, uploadFile]);

  const remove = useCallback((id: string) => {
    cancel(id);
    setFiles((prev) => prev.filter((f) => f.id !== id));
  }, [cancel]);

  const totalProgress = files.length
    ? Math.round(files.reduce((s, f) => s + f.progress, 0) / files.length)
    : 0;

  const summary = {
    total: files.length,
    done: files.filter((f) => f.status === "done").length,
    uploading: files.filter((f) => f.status === "uploading").length,
    queued: files.filter((f) => f.status === "queued").length,
    error: files.filter((f) => f.status === "error").length,
    totalProgress,
  };

  return { files, addFiles, startAll, pause, resume, cancel, retry, remove, summary };
}
