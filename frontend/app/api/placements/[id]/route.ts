import { NextRequest, NextResponse } from "next/server";
import { backendFetch } from "@/lib/server-api";
import type { ContentPlacement } from "@/lib/types";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const placement = await backendFetch<ContentPlacement>(
      `/placements/${id}/`
    );
    return NextResponse.json(placement);
  } catch (error) {
    console.error("Failed to fetch placement:", error);
    return NextResponse.json(
      { error: "Failed to fetch placement" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const body = await request.json();
    const placement = await backendFetch<ContentPlacement>(
      `/placements/${id}/`,
      {
        method: "PATCH",
        body,
      }
    );
    return NextResponse.json(placement);
  } catch (error) {
    console.error("Failed to update placement:", error);
    return NextResponse.json(
      { error: "Failed to update placement" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    await backendFetch(`/placements/${id}/`, { method: "DELETE" });
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error("Failed to delete placement:", error);
    return NextResponse.json(
      { error: "Failed to delete placement" },
      { status: 500 }
    );
  }
}
