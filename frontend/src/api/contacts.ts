import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "./client";
import type { ContactsResponse, ContactSyncResult } from "@/types";

export function useContacts() {
  return useQuery<ContactsResponse>({
    queryKey: ["contacts"],
    queryFn: async () => {
      const res = await apiClient.get<ContactsResponse>("/contacts");
      return res.data;
    },
  });
}

export function useSyncContacts() {
  const queryClient = useQueryClient();
  return useMutation<ContactSyncResult, Error>({
    mutationFn: async () => {
      const res = await apiClient.post<ContactSyncResult>("/contacts/sync");
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contacts"] });
    },
  });
}
