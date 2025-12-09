"use client";

import Link from "next/link";
import {
  Users,
  Megaphone,
  Target,
  TrendingUp,
  ExternalLink,
  Youtube,
  ArrowRight,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { PlatformChart } from "@/components/charts/PlatformChart";
import { StatusChart } from "@/components/charts/StatusChart";
import { useDashboardSummary } from "@/services/dashboard";
import type { ContentPlacement } from "@/lib/types";

const STATUS_COLORS: Record<string, string> = {
  planned: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  in_progress:
    "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300",
  live: "bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300",
  rejected: "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300",
};

const PLATFORM_ICONS: Record<string, React.ReactNode> = {
  youtube: <Youtube className="h-4 w-4 text-red-500" />,
  reddit: (
    <div className="h-4 w-4 rounded-full bg-orange-500 flex items-center justify-center">
      <span className="text-white text-[8px] font-bold">r/</span>
    </div>
  ),
};

function StatCard({
  title,
  value,
  icon: Icon,
  description,
}: {
  title: string;
  value: number | string;
  icon: React.ElementType;
  description?: string;
}) {
  return (
    <Card className="dark:bg-slate-900 dark:border-slate-800">
      <CardContent className="pt-4 sm:pt-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
              {title}
            </p>
            <p className="text-2xl sm:text-3xl font-bold mt-1 dark:text-white">
              {value}
            </p>
            {description && (
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 hidden sm:block">
                {description}
              </p>
            )}
          </div>
          <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-full bg-cyan-50 dark:bg-cyan-900/30 flex items-center justify-center">
            <Icon className="h-5 w-5 sm:h-6 sm:w-6 text-cyan-600 dark:text-cyan-400" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function RecentPlacementRow({ placement }: { placement: ContentPlacement }) {
  return (
    <div className="flex items-center gap-3 sm:gap-4 py-3 border-b dark:border-slate-800 last:border-0">
      <div className="shrink-0">{PLATFORM_ICONS[placement.platform]}</div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate dark:text-white">
          {placement.title}
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
          Campaign ID: {placement.campaign}
        </p>
      </div>
      <Badge
        className={`${STATUS_COLORS[placement.status]} hidden sm:inline-flex`}
      >
        {placement.status_display}
      </Badge>
      <Button variant="ghost" size="sm" asChild className="shrink-0">
        <a
          href={placement.target_url}
          target="_blank"
          rel="noopener noreferrer"
        >
          <ExternalLink className="h-4 w-4" />
        </a>
      </Button>
    </div>
  );
}

export default function Dashboard() {
  const { data, isLoading, error } = useDashboardSummary();

  if (error) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 sm:p-6 text-center">
          <p className="text-red-600 dark:text-red-400 font-medium">
            Failed to load dashboard
          </p>
          <p className="text-red-500 dark:text-red-400/70 text-sm mt-1">
            Make sure the backend server is running on{" "}
            {process.env.NEXT_PUBLIC_API_BASE_URL}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
          Campaign Overview
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm sm:text-base">
          Track your visibility campaigns and content placements across
          platforms
        </p>
      </div>

      {/* Stats Grid - 2 cols on mobile, 4 on desktop */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 mb-6 sm:mb-8">
        {isLoading ? (
          <>
            {[1, 2, 3, 4].map((i) => (
              <Card key={i} className="dark:bg-slate-900 dark:border-slate-800">
                <CardContent className="pt-4 sm:pt-6">
                  <Skeleton className="h-4 w-20 sm:w-24 mb-2" />
                  <Skeleton className="h-6 sm:h-8 w-12 sm:w-16" />
                </CardContent>
              </Card>
            ))}
          </>
        ) : (
          <>
            <StatCard
              title="Total Clients"
              value={data?.total_clients || 0}
              icon={Users}
              description="Companies managed"
            />
            <StatCard
              title="Total Campaigns"
              value={data?.total_campaigns || 0}
              icon={Megaphone}
              description={`${data?.active_campaigns || 0} active`}
            />
            <StatCard
              title="Total Placements"
              value={data?.total_placements || 0}
              icon={Target}
              description="Across all platforms"
            />
            <StatCard
              title="Active Campaigns"
              value={data?.active_campaigns || 0}
              icon={TrendingUp}
              description="Currently running"
            />
          </>
        )}
      </div>

      {/* Charts Grid - 1 col on mobile, 2 on desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
        <Card className="overflow-hidden dark:bg-slate-900 dark:border-slate-800">
          <CardHeader className="pb-2 sm:pb-4">
            <CardTitle className="text-base sm:text-lg dark:text-white">
              Placements by Platform
            </CardTitle>
          </CardHeader>
          <CardContent className="px-2 sm:px-6">
            {isLoading ? (
              <Skeleton className="h-48 sm:h-64 w-full" />
            ) : (
              <div className="h-48 sm:h-64 w-full">
                <PlatformChart data={data?.placements_by_platform || []} />
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="overflow-hidden dark:bg-slate-900 dark:border-slate-800">
          <CardHeader className="pb-2 sm:pb-4">
            <CardTitle className="text-base sm:text-lg dark:text-white">
              Placements by Status
            </CardTitle>
          </CardHeader>
          <CardContent className="px-2 sm:px-6">
            {isLoading ? (
              <Skeleton className="h-48 sm:h-64 w-full" />
            ) : (
              <div className="h-48 sm:h-64 w-full">
                <StatusChart data={data?.placements_by_status || []} />
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Placements */}
      <Card className="dark:bg-slate-900 dark:border-slate-800">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <CardTitle className="text-base sm:text-lg dark:text-white">
            Recent Placements
          </CardTitle>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/placements">
              View All
              <ArrowRight className="h-4 w-4 ml-1" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="h-6 w-6 rounded" />
                  <div className="flex-1">
                    <Skeleton className="h-4 w-full mb-2" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : data?.recent_placements && data.recent_placements.length > 0 ? (
            <div>
              {data.recent_placements.map((placement) => (
                <RecentPlacementRow key={placement.id} placement={placement} />
              ))}
            </div>
          ) : (
            <div className="text-center py-6 sm:py-8 text-slate-500 dark:text-slate-400">
              <Target className="h-10 w-10 sm:h-12 sm:w-12 mx-auto mb-3 text-slate-300 dark:text-slate-600" />
              <p>No placements yet</p>
              <p className="text-sm mt-1">
                Start by creating a client and campaign
              </p>
              <Button asChild className="mt-4">
                <Link href="/clients">Create Client</Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
