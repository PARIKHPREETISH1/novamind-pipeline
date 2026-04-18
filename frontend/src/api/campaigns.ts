import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "./client";
import type {
  CampaignListResponse,
  Campaign,
  CampaignStatus,
  SendCampaignResponse,
} from "@/types";

export function useCampaigns(page = 1, limit = 10, status?: CampaignStatus) {
  return useQuery<CampaignListResponse>({
    queryKey: ["campaigns", page, limit, status],
    queryFn: async () => {
      const params: Record<string, string | number> = { page, limit };
      if (status) params.status = status;
      const res = await apiClient.get<CampaignListResponse>("/campaigns", { params });
      return res.data;
    },
  });
}

export function useCampaign(id: string) {
  return useQuery<Campaign>({
    queryKey: ["campaign", id],
    queryFn: async () => {
      const res = await apiClient.get<Campaign>(`/campaigns/${id}`);
      return res.data;
    },
    enabled: !!id,
  });
}

export function useApproveCampaign() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (campaignId: string) => {
      const res = await apiClient.post(`/campaigns/${campaignId}/approve`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["campaigns"] });
      queryClient.invalidateQueries({ queryKey: ["campaign"] });
    },
  });
}

export function useApproveNewsletter() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      campaignId,
      newsletterId,
    }: {
      campaignId: string;
      newsletterId: string;
    }) => {
      const res = await apiClient.post(
        `/campaigns/${campaignId}/approve/newsletter/${newsletterId}`
      );
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["campaign"] });
    },
  });
}

export function useSendCampaign() {
  const queryClient = useQueryClient();
  return useMutation<SendCampaignResponse, Error, string>({
    mutationFn: async (campaignId) => {
      const res = await apiClient.post<SendCampaignResponse>(
        `/campaigns/${campaignId}/send`
      );
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["campaigns"] });
      queryClient.invalidateQueries({ queryKey: ["campaign"] });
    },
  });
}
