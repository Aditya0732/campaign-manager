import { NextRequest, NextResponse } from "next/server";
import { backendFetch } from "@/lib/server-api";
import type { Campaign } from "@/lib/types";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const clientId = searchParams.get("client");

    const campaigns = await backendFetch<Campaign[]>("/campaigns/", {
      params: clientId ? { client: clientId } : undefined,
    });
    return NextResponse.json(campaigns);
  } catch (error) {
    console.error("Failed to fetch campaigns:", error);
    return NextResponse.json(
      { error: "Failed to fetch campaigns" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const campaign = await backendFetch<Campaign>("/campaigns/", {
      method: "POST",
      body,
    });
    return NextResponse.json(campaign, { status: 201 });
  } catch (error) {
    console.error("Failed to create campaign:", error);
    return NextResponse.json(
      { error: "Failed to create campaign" },
      { status: 500 }
    );
  }
}
