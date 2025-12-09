import { NextRequest, NextResponse } from "next/server";
import { backendFetch } from "@/lib/server-api";
import type { RedditThread, SearchResponse } from "@/lib/types";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("query");
    const limit = searchParams.get("limit") || "10";
    const sort = searchParams.get("sort") || "relevance";
    const time = searchParams.get("time") || "all";

    if (!query) {
      return NextResponse.json(
        { error: "Query parameter is required" },
        { status: 400 }
      );
    }

    const results = await backendFetch<SearchResponse<RedditThread>>(
      "/integrations/reddit/search/",
      {
        params: { query, limit, sort, time },
      }
    );
    return NextResponse.json(results);
  } catch (error) {
    console.error("Failed to search Reddit:", error);
    return NextResponse.json(
      { results: [], error: "Failed to search Reddit" },
      { status: 500 }
    );
  }
}
