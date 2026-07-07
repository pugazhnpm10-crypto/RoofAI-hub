import { api } from "@/lib/api";
import type { Job, PaginatedResponse } from "@/types";

export interface JobFilters {
  page?: number;
  per_page?: number;
  search?: string;
  status?: string;
  priority?: string;
  roof_type?: string;
}

export const jobsService = {
  async list(filters: JobFilters = {}): Promise<PaginatedResponse<Job>> {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== undefined && v !== "") params.append(k, String(v));
    });
    const { data } = await api.get<PaginatedResponse<Job>>(
      `/jobs?${params.toString()}`
    );
    return data;
  },

  async get(id: number): Promise<Job> {
    const { data } = await api.get<Job>(`/jobs/${id}`);
    return data;
  },

  async create(payload: Partial<Job>): Promise<Job> {
    const { data } = await api.post<Job>("/jobs", payload);
    return data;
  },

  async update(id: number, payload: Partial<Job>): Promise<Job> {
    const { data } = await api.patch<Job>(`/jobs/${id}`, payload);
    return data;
  },

  async delete(id: number): Promise<void> {
    await api.delete(`/jobs/${id}`);
  },
};
