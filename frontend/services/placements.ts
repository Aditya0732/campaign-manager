"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";
import type { ContentPlacement } from "@/lib/types";
import { campaignKeys } from "./campaigns";
import { dashboardKeys } from "./dashboard";

interface PlacementFilters {
  campaign?: number;
  platform?: string;
  status?: string;
}

export const placementKeys = {
  all: ["placements"] as const,
  list: (filters?: PlacementFilters) =>
    filters ? (["placements", filters] as const) : (["placements"] as const),
  detail: (id: number) => ["placements", id] as const,
};

export function usePlacements(filters?: PlacementFilters) {
  return useQuery({
    queryKey: placementKeys.list(filters),
    queryFn: () =>
      apiFetch<ContentPlacement[]>("/placements", {
        params: filters as Record<string, string | number | undefined>,
      }),
  });
}

export function usePlacement(id: number) {
  return useQuery({
    queryKey: placementKeys.detail(id),
    queryFn: () => apiFetch<ContentPlacement>(`/placements/${id}`),
    enabled: !!id,
  });
}

export function useCreatePlacement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: Partial<ContentPlacement>) =>
      apiFetch<ContentPlacement>("/placements", { method: "POST", body: data }),
    onSuccess: (placement) => {
      queryClient.invalidateQueries({ queryKey: placementKeys.all });
      queryClient.invalidateQueries({
        queryKey: campaignKeys.detail(placement.campaign),
      });
      queryClient.invalidateQueries({ queryKey: dashboardKeys.summary });
    },
  });
}

export function useUpdatePlacement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: Partial<ContentPlacement>;
    }) =>
      apiFetch<ContentPlacement>(`/placements/${id}`, {
        method: "PATCH",
        body: data,
      }),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: placementKeys.all });
      queryClient.invalidateQueries({
        queryKey: placementKeys.detail(variables.id),
      });
      queryClient.invalidateQueries({ queryKey: dashboardKeys.summary });
    },
  });
}

export function useDeletePlacement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) =>
      apiFetch(`/placements/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: placementKeys.all });
      queryClient.invalidateQueries({ queryKey: campaignKeys.all });
      queryClient.invalidateQueries({ queryKey: dashboardKeys.summary });
    },
  });
}
