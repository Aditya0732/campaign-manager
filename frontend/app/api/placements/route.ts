import { NextRequest, NextResponse } from "next/server";
import { backendFetch } from "@/lib/server-api";
import type { ContentPlacement } from "@/lib/types";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const campaignId = searchParams.get("campaign");
    const platform = searchParams.get("platform");
    const status = searchParams.get("status");

    const params: Record<string, string> = {};
    if (campaignId) params.campaign = campaignId;
    if (platform) params.platform = platform;
    if (status) params.status = status;

    const placements = await backendFetch<ContentPlacement[]>("/placements/", {
      params: Object.keys(params).length > 0 ? params : undefined,
    });
    return NextResponse.json(placements);
  } catch (error) {
    console.error("Failed to fetch placements:", error);
    return NextResponse.json(
      { error: "Failed to fetch placements" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const placement = await backendFetch<ContentPlacement>("/placements/", {
      method: "POST",
      body,
    });
    return NextResponse.json(placement, { status: 201 });
  } catch (error) {
    console.error("Failed to create placement:", error);
    return NextResponse.json(
      { error: "Failed to create placement" },
      { status: 500 }
    );
  }
}
