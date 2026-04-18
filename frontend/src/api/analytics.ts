import { useQuery } from "@tanstack/react-query";
import { apiClient } from "./client";
import type { CampaignAnalytics, AnalyticsSummary, TopicSuggestion } from "@/types";

export function useCampaignAnalytics(campaignId: string, enabled = true) {
  return useQuery<CampaignAnalytics>({
    queryKey: ["analytics", campaignId],
    queryFn: async () => {
      const res = await apiClient.get<CampaignAnalytics>(`/analytics/${campaignId}`);
      return res.data;
    },
    enabled: enabled && !!campaignId,
  });
}

export function useAnalyticsSummary() {
  return useQuery<AnalyticsSummary>({
    queryKey: ["analytics", "summary"],
    queryFn: async () => {
      const res = await apiClient.get<AnalyticsSummary>("/analytics/summary");
      return res.data;
    },
  });
}

export function useTopicSuggestions() {
  return useQuery<{ suggestions: TopicSuggestion[] }>({
    queryKey: ["insights", "topics"],
    queryFn: async () => {
      const res = await apiClient.get<{ suggestions: TopicSuggestion[] }>("/insights/topics");
      return res.data;
    },
  });
}
