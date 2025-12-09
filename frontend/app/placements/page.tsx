"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, Target, Filter, Youtube, ExternalLink } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { usePlacements } from "@/services/placements";

const STATUS_COLORS: Record<string, string> = {
  planned: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  in_progress: "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300",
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

export default function PlacementsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [platformFilter, setPlatformFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const { data: placements, isLoading, error } = usePlacements();

  const filteredPlacements = placements?.filter((placement) => {
    const matchesSearch = placement.title
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesPlatform =
      platformFilter === "all" || placement.platform === platformFilter;

    const matchesStatus =
      statusFilter === "all" || placement.status === statusFilter;

    return matchesSearch && matchesPlatform && matchesStatus;
  });

  if (error) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 sm:p-6 text-center">
          <p className="text-red-600 dark:text-red-400 font-medium">Failed to load placements</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">All Placements</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm sm:text-base">
          View and manage all content placements across campaigns
        </p>
      </div>

      <Card className="dark:bg-slate-900 dark:border-slate-800">
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search placements..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Select value={platformFilter} onValueChange={setPlatformFilter}>
                <SelectTrigger className="w-full sm:w-40">
                  <SelectValue placeholder="Platform" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Platforms</SelectItem>
                  <SelectItem value="youtube">YouTube</SelectItem>
                  <SelectItem value="reddit">Reddit</SelectItem>
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-40">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="planned">Planned</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="live">Live</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : filteredPlacements && filteredPlacements.length > 0 ? (
            <div className="overflow-x-auto -mx-4 sm:mx-0">
              <div className="min-w-[600px] sm:min-w-0 px-4 sm:px-0">
                <Table>
                  <TableHeader>
                    <TableRow className="dark:border-slate-800">
                      <TableHead className="w-12 dark:text-slate-400">Platform</TableHead>
                      <TableHead className="dark:text-slate-400">Title</TableHead>
                      <TableHead className="hidden sm:table-cell dark:text-slate-400">Campaign</TableHead>
                      <TableHead className="hidden md:table-cell dark:text-slate-400">Type</TableHead>
                      <TableHead className="dark:text-slate-400">Status</TableHead>
                      <TableHead className="text-right hidden lg:table-cell dark:text-slate-400">Impressions</TableHead>
                      <TableHead className="text-right hidden lg:table-cell dark:text-slate-400">Clicks</TableHead>
                      <TableHead className="text-right hidden xl:table-cell dark:text-slate-400">Engagements</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredPlacements.map((placement) => (
                      <TableRow key={placement.id} className="dark:border-slate-800">
                        <TableCell>{PLATFORM_ICONS[placement.platform]}</TableCell>
                        <TableCell>
                          <a
                            href={placement.target_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium hover:text-cyan-600 dark:text-white dark:hover:text-cyan-400 flex items-center gap-1 max-w-[150px] sm:max-w-xs"
                          >
                            <span className="truncate">{placement.title}</span>
                            <ExternalLink className="h-3 w-3 shrink-0" />
                          </a>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">
                          <Link
                            href={`/campaigns/${placement.campaign}`}
                            className="text-slate-600 dark:text-slate-400 hover:text-cyan-600 dark:hover:text-cyan-400"
                          >
                            Campaign #{placement.campaign}
                          </Link>
                        </TableCell>
                        <TableCell className="text-slate-500 dark:text-slate-400 hidden md:table-cell">
                          {placement.placement_type_display}
                        </TableCell>
                        <TableCell>
                          <Badge className={STATUS_COLORS[placement.status]}>
                            <span className="hidden sm:inline">{placement.status_display}</span>
                            <span className="sm:hidden">{placement.status_display.slice(0, 4)}</span>
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right hidden lg:table-cell dark:text-slate-300">
                          {placement.impressions.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right hidden lg:table-cell dark:text-slate-300">
                          {placement.clicks.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right hidden xl:table-cell dark:text-slate-300">
                          {placement.engagements.toLocaleString()}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 sm:py-12">
              <Target className="h-10 w-10 sm:h-12 sm:w-12 mx-auto mb-3 text-slate-300 dark:text-slate-600" />
              <p className="text-slate-500 dark:text-slate-400 font-medium">No placements found</p>
              <p className="text-slate-400 dark:text-slate-500 text-sm mt-1">
                {searchTerm || platformFilter !== "all" || statusFilter !== "all"
                  ? "Try adjusting your filters"
                  : "Add placements from a campaign page"}
              </p>
              <Button asChild className="mt-4">
                <Link href="/campaigns">Go to Campaigns</Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
