"use client";

import { apiFetch } from "@/lib/api-client";
import type { YouTubeVideo, RedditThread, SearchResponse } from "@/lib/types";

export async function searchYouTube(
  query: string,
  maxResults = 10
): Promise<SearchResponse<YouTubeVideo>> {
  return apiFetch<SearchResponse<YouTubeVideo>>(
    "/integrations/youtube/search",
    {
      params: { query, max_results: maxResults },
    }
  );
}

export async function searchReddit(
  query: string,
  limit = 10,
  sort = "relevance",
  time = "all"
): Promise<SearchResponse<RedditThread>> {
  return apiFetch<SearchResponse<RedditThread>>("/integrations/reddit/search", {
    params: { query, limit, sort, time },
  });
}
