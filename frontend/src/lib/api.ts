import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import type { Job, JobCreate, JobListResponse, SalesRep, TokenResponse } from "@/types";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1";

export const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 30_000,
});

// ─── Token helpers ─────────────────────────────────────────────────────────────

const TOKEN_KEY = "roofai_access";
const REFRESH_KEY = "roofai_refresh";

export const tokenStore = {
  get: () => (typeof window !== "undefined" ? localStorage.getItem(TOKEN_KEY) : null),
  getRefresh: () => (typeof window !== "undefined" ? localStorage.getItem(REFRESH_KEY) : null),
  set: (t: TokenResponse) => {
    localStorage.setItem(TOKEN_KEY, t.access_token);
    localStorage.setItem(REFRESH_KEY, t.refresh_token);
  },
  clear: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_KEY);
  },
};

// ─── Request interceptor — attach access token ─────────────────────────────────

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = tokenStore.get();
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ─── Response interceptor — refresh on 401 ────────────────────────────────────

let refreshing: Promise<string> | null = null;

api.interceptors.response.use(
  (r) => r,
  async (error: AxiosError) => {
    const original = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      const refresh = tokenStore.getRefresh();
      if (!refresh) {
        tokenStore.clear();
        window.location.href = "/auth/login";
        return Promise.reject(error);
      }
      try {
        if (!refreshing) {
          refreshing = api
            .post<TokenResponse>("/auth/refresh", { refresh_token: refresh })
            .then((res) => {
              tokenStore.set(res.data);
              return res.data.access_token;
            })
            .finally(() => { refreshing = null; });
        }
        const newToken = await refreshing;
        original.headers!.Authorization = `Bearer ${newToken}`;
        return api(original);
      } catch {
        tokenStore.clear();
        window.location.href = "/auth/login";
        return Promise.reject(error);
      }
    }
    return Promise.reject(error);
  }
);

// ─── Typed API methods ─────────────────────────────────────────────────────────

export const authApi = {
  login: (email: string, password: string) =>
    api.post<TokenResponse>("/auth/login", { email, password }),
  register: (data: { email: string; username: string; full_name: string; password: string }) =>
    api.post("/auth/register", data),
  me: () => api.get("/auth/me"),
  changePassword: (current_password: string, new_password: string) =>
    api.post("/auth/change-password", { current_password, new_password }),
  forgotPassword: (email: string) => api.post("/auth/forgot-password", { email }),
};

export const jobsApi = {
  list: (params?: Record<string, unknown>) => api.get<JobListResponse>("/jobs", { params }),
  get: (jobId: string) => api.get<Job>(`/jobs/${jobId}`),
  create: (data: JobCreate) => api.post<Job>("/jobs", data),
  update: (jobId: string, data: unknown) => api.patch<Job>(`/jobs/${jobId}`, data),
  delete: (jobId: string) => api.delete(`/jobs/${jobId}`),
  validateFolder: (filenames: string[], folder_name: string, total_size_bytes: number) =>
    api.post("/jobs/validate-folder", filenames, { params: { folder_name, total_size_bytes } }),
  uploadFiles: (jobId: string, files: File[], category?: string) => {
    const form = new FormData();
    files.forEach((f) => form.append("files", f));
    return api.post(`/jobs/${jobId}/files`, form, {
      headers: { "Content-Type": "multipart/form-data" },
      params: category ? { category } : {},
    });
  },
  getComments: (jobId: string) => api.get(`/jobs/${jobId}/comments`),
  addComment: (jobId: string, body: string, parent_id?: number) =>
    api.post(`/jobs/${jobId}/comments`, { body, parent_id }),
  stats: () => api.get("/jobs/meta/stats"),
  salesReps: () => api.get<SalesRep[]>("/jobs/meta/sales-reps"),
};

export const usersApi = {
  list: () => api.get("/users"),
  get: (id: number) => api.get(`/users/${id}`),
  update: (id: number, data: unknown) => api.patch(`/users/${id}`, data),
  delete: (id: number) => api.delete(`/users/${id}`),
};

export const analyticsApi = {
  dashboard: () => api.get("/analytics/dashboard"),
  uploadsPerDay: (days?: number) => api.get("/analytics/uploads-per-day", { params: { days } }),
  topUploaders: () => api.get("/analytics/top-uploaders"),
  recentActivity: (limit?: number) => api.get("/analytics/recent-activity", { params: { limit } }),
};
