// ─── Auth ──────────────────────────────────────────────────────────────────────

export type UserRole = "admin" | "user";

export interface User {
  id: number;
  email: string;
  username: string;
  full_name: string;
  role: UserRole;
  is_active: boolean;
  avatar_url: string | null;
  storage_used_bytes: number;
  created_at: string;
  last_active_at: string | null;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
}

// ─── Jobs ──────────────────────────────────────────────────────────────────────

export type JobType = "2d" | "3d";
export type JobDifficulty = "standard" | "complex" | "difficult";
export type QAStatus = "pending" | "approved" | "rejected";

export type PropertyType = "residential" | "commercial" | "industrial";
export type RoofType = "shingle" | "tile" | "metal" | "flat" | "slate" | "other";
export type JobPriority = "low" | "medium" | "high" | "urgent";
export type JobStatus = "new" | "scheduled" | "in_progress" | "completed" | "cancelled";

export interface JobAvailability {
  overhead: boolean;
  north: boolean;
  east: boolean;
  west: boolean;
  south: boolean;
  street_view: boolean;
  ground_altitude: boolean;
  before: boolean;
  after: boolean;
  roof_under: boolean;
  viewer_3d: boolean;
  pitch: boolean;
  height: boolean;
  qa: boolean;
}

export interface SalesRep {
  id: number;
  full_name: string;
  email: string;
}

export interface DuplicateJobInfo {
  job_id: string;
  property_address: string;
  client_name: string | null;
  created_at: string;
}

export interface Job {
  id: number;
  job_id: string;
  property_address: string;
  client_name: string | null;
  notes: string | null;
  tags: string | null;
  job_type: JobType;
  difficulty: JobDifficulty;
  qa_status: QAStatus;

  // Customer Information
  customer_email: string | null;
  customer_phone: string | null;

  // Property Information
  property_type: PropertyType;
  lot_size_sqft: number | null;

  // Roof Information
  roof_type: RoofType;
  roof_age_years: number | null;
  stories: number | null;

  // Sales Rep / Priority / Status
  sales_rep_id: number | null;
  sales_rep_name: string | null;
  priority: JobPriority;
  job_status: JobStatus;

  image_count: number;
  video_count: number;
  document_count: number;
  folder_size_bytes: number;

  files?: JobFile[];

  availability: JobAvailability;

  uploader_id: number;
    uploader_name: string;
    created_at: string;
    updated_at: string;
  }

export interface JobListResponse {
  items: Job[];
  total: number;
  page: number;
  per_page: number;
  pages: number;
}

export interface JobCreate {
  property_address: string;
  client_name?: string;
  notes?: string;
  tags?: string;
  job_type?: JobType;
  difficulty?: JobDifficulty;

  // Customer Information
  customer_email?: string;
  customer_phone?: string;

  // Property Information
  property_type?: PropertyType;
  lot_size_sqft?: number;

  // Roof Information
  roof_type?: RoofType;
  roof_age_years?: number;
  stories?: number;

  // Sales Rep / Priority / Status
  sales_rep_id?: number;
  priority?: JobPriority;
  job_status?: JobStatus;

  // Duplicate-detection override
  force_create?: boolean;
}

// ─── Files ─────────────────────────────────────────────────────────────────────

export type FileCategory =
  | "overhead" | "north" | "east" | "west" | "south"
  | "street_view" | "ground_altitude" | "before" | "after"
  | "roof_under" | "3d_viewer" | "pitch" | "height" | "qa"
  | "video" | "document" | "other";

export interface JobFile {
  id: number;
  original_filename: string;
  stored_path: string;
  thumbnail_path: string | null;
  category: FileCategory;
  mime_type: string;
  size_bytes: number;
  width: number | null;
  height: number | null;
  duration_seconds: number | null;
  is_primary: boolean;
  sort_order: number;
  created_at: string;
}

// ─── Validation ────────────────────────────────────────────────────────────────

export interface ValidationItem {
  name: string;
  category: string;
  found: boolean;
  filename: string | null;
}

export interface FolderValidationReport {
  folder_name: string;
  image_count: number;
  video_count: number;
  document_count: number;
  total_size_bytes: number;
  detected_job_type: JobType;
  items: ValidationItem[];
  missing_required: string[];
  can_proceed: boolean;
  duplicate_warning: string | null;
}

// ─── Comments ──────────────────────────────────────────────────────────────────

export interface Comment {
  id: number;
  body: string;
  author_id: number;
  author_name: string;
  author_avatar: string | null;
  parent_id: number | null;
  created_at: string;
  updated_at: string;
  replies: Comment[];
}

// ─── Analytics ─────────────────────────────────────────────────────────────────

export interface DashboardStats {
  total_jobs: number;
  total_users: number;
  total_images: number;
  total_videos: number;
  total_storage_bytes: number;
  jobs_3d: number;
  jobs_2d: number;
  today_uploads: number;
  week_uploads: number;
  month_uploads: number;
}

export interface ActivityLog {
  id: number;
  action: string;
  detail: string | null;
  user: string | null;
  job_id: string | null;
  created_at: string;
}

// ─── Upload state ──────────────────────────────────────────────────────────────

export type UploadStatus = "queued" | "uploading" | "paused" | "done" | "error";

export interface UploadFile {
  id: string;
  file: File;
  name: string;
  size: number;
  category: FileCategory | null;
  status: UploadStatus;
  progress: number;
  error: string | null;
}

export interface JobFile {
  id: number;
  original_filename: string;
  stored_path: string;
  thumbnail_path: string | null;
  category: string;
  mime_type: string;
}

export interface Job {
  ...
  files?: JobFile[];
}