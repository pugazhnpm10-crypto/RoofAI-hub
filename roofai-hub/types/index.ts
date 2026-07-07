// Auth
export interface User {
  id: number;
  email: string;
  full_name: string;
  role: "admin" | "qa" | "uploader" | "viewer";
  is_active: boolean;
  created_at: string;
  avatar?: string;
}

export interface AuthTokens {
  access_token: string;
  token_type: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  full_name: string;
}

// Jobs
export interface Job {
  id: number;
  title: string;
  customer_name: string;
  address: string;
  status: "pending" | "in_progress" | "qa_review" | "completed" | "archived";
  qa_status: "pending" | "passed" | "failed" | "not_required";
  roof_type: string;
  priority: "low" | "medium" | "high" | "urgent";
  assigned_to?: number;
  assigned_user?: User;
  created_at: string;
  updated_at: string;
  file_count?: number;
  notes?: string;
}

// Analytics
export interface AnalyticsSummary {
  total_jobs: number;
  jobs_today: number;
  total_uploads: number;
  uploads_today: number;
  storage_used_gb: number;
  storage_limit_gb: number;
  pending_qa: number;
  completed_this_week: number;
}

export interface DailyUploadStat {
  date: string;
  count: number;
  size_mb: number;
}

export interface TopUploader {
  user_id: number;
  full_name: string;
  upload_count: number;
  total_size_mb: number;
}

// Upload
export interface UploadedFile {
  id: number;
  job_id: number;
  filename: string;
  file_type: string;
  file_size: number;
  uploaded_by: number;
  created_at: string;
  url?: string;
  thumbnail_url?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  per_page: number;
  pages: number;
}

export interface ApiError {
  detail: string;
}
