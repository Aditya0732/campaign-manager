import { NextResponse } from "next/server";
import { backendFetch } from "@/lib/server-api";
import type { DashboardSummary } from "@/lib/types";

export async function GET() {
  try {
    const summary = await backendFetch<DashboardSummary>("/dashboard/summary/");
    return NextResponse.json(summary);
  } catch (error) {
    console.error("Failed to fetch dashboard summary:", error);
    return NextResponse.json(
      { error: "Failed to fetch dashboard summary" },
      { status: 500 }
    );
  }
}
