import { NextRequest, NextResponse } from "next/server";
import { backendFetch } from "@/lib/server-api";
import type { YouTubeVideo, SearchResponse } from "@/lib/types";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("query");
    const maxResults = searchParams.get("max_results") || "10";

    if (!query) {
      return NextResponse.json(
        { error: "Query parameter is required" },
        { status: 400 }
      );
    }

    const results = await backendFetch<SearchResponse<YouTubeVideo>>(
      "/integrations/youtube/search/",
      {
        params: { query, max_results: maxResults },
      }
    );
    return NextResponse.json(results);
  } catch (error) {
    console.error("Failed to search YouTube:", error);
    return NextResponse.json(
      { results: [], error: "Failed to search YouTube" },
      { status: 500 }
    );
  }
}
