import { api } from "@/lib/api";
import type { AnalyticsSummary, DailyUploadStat, TopUploader } from "@/types";

export const analyticsService = {
  async summary(): Promise<AnalyticsSummary> {
    const { data } = await api.get<AnalyticsSummary>("/analytics/summary");
    return data;
  },

  async dailyUploads(days = 30): Promise<DailyUploadStat[]> {
    const { data } = await api.get<DailyUploadStat[]>(
      `/analytics/uploads/daily?days=${days}`
    );
    return data;
  },

  async topUploaders(limit = 5): Promise<TopUploader[]> {
    const { data } = await api.get<TopUploader[]>(
      `/analytics/uploaders/top?limit=${limit}`
    );
    return data;
  },
};
