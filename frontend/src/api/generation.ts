import { useMutation } from "@tanstack/react-query";
import { apiClient } from "./client";
import type { GenerateRequest, GenerateResponse, RegenerateRequest, RegenerateResponse } from "@/types";

export function useGenerateContent() {
  return useMutation<GenerateResponse, Error, GenerateRequest>({
    mutationFn: async (data) => {
      const res = await apiClient.post<GenerateResponse>("/generate", data);
      return res.data;
    },
  });
}

export function useRegenerateNewsletter(campaignId: string) {
  return useMutation<RegenerateResponse, Error, RegenerateRequest>({
    mutationFn: async (data) => {
      const res = await apiClient.post<RegenerateResponse>(
        `/generate/${campaignId}/regenerate`,
        data
      );
      return res.data;
    },
  });
}
