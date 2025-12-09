"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";
import type { Campaign, ContentPlacement } from "@/lib/types";
import { clientKeys } from "./clients";

export const campaignKeys = {
  all: ["campaigns"] as const,
  list: (filters?: { client?: number }) =>
    filters ? (["campaigns", filters] as const) : (["campaigns"] as const),
  detail: (id: number) => ["campaigns", id] as const,
};

export function useCampaigns(clientId?: number) {
  return useQuery({
    queryKey: campaignKeys.list(clientId ? { client: clientId } : undefined),
    queryFn: () =>
      apiFetch<Campaign[]>("/campaigns", {
        params: clientId ? { client: clientId } : undefined,
      }),
  });
}

export function useCampaign(id: number) {
  return useQuery({
    queryKey: campaignKeys.detail(id),
    queryFn: () =>
      apiFetch<Campaign & { placements: ContentPlacement[] }>(
        `/campaigns/${id}`
      ),
    enabled: !!id,
  });
}

export function useCreateCampaign() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: Partial<Campaign>) =>
      apiFetch<Campaign>("/campaigns", { method: "POST", body: data }),
    onSuccess: (campaign) => {
      queryClient.invalidateQueries({ queryKey: campaignKeys.all });
      queryClient.invalidateQueries({
        queryKey: clientKeys.detail(campaign.client),
      });
    },
  });
}

export function useUpdateCampaign() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Campaign> }) =>
      apiFetch<Campaign>(`/campaigns/${id}`, { method: "PATCH", body: data }),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: campaignKeys.all });
      queryClient.invalidateQueries({
        queryKey: campaignKeys.detail(variables.id),
      });
    },
  });
}

export function useDeleteCampaign() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) =>
      apiFetch(`/campaigns/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: campaignKeys.all });
      queryClient.invalidateQueries({ queryKey: clientKeys.all });
    },
  });
}
