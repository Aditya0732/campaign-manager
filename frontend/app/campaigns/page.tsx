"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, Megaphone, Filter } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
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
import { useCampaigns } from "@/services/campaigns";

const STATUS_COLORS: Record<string, string> = {
  planned: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  active:
    "bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300",
  completed: "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300",
  on_hold:
    "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/50 dark:text-yellow-300",
};

export default function CampaignsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const { data: campaigns, isLoading, error } = useCampaigns();

  const filteredCampaigns = campaigns?.filter((campaign) => {
    const matchesSearch =
      campaign.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      campaign.client_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      campaign.target_keywords.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || campaign.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  if (error) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 sm:p-6 text-center">
          <p className="text-red-600 dark:text-red-400 font-medium">
            Failed to load campaigns
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
          All Campaigns
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm sm:text-base">
          View and manage all campaigns across clients
        </p>
      </div>

      <Card className="dark:bg-slate-900 dark:border-slate-800">
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search campaigns..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-40">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="planned">Planned</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="on_hold">On Hold</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : filteredCampaigns && filteredCampaigns.length > 0 ? (
            <div className="overflow-x-auto -mx-4 sm:mx-0">
              <div className="min-w-[600px] sm:min-w-0 px-4 sm:px-0">
                <Table>
                  <TableHeader>
                    <TableRow className="dark:border-slate-800">
                      <TableHead className="dark:text-slate-400">
                        Campaign
                      </TableHead>
                      <TableHead className="hidden sm:table-cell dark:text-slate-400">
                        Client
                      </TableHead>
                      <TableHead className="hidden md:table-cell dark:text-slate-400">
                        Keywords
                      </TableHead>
                      <TableHead className="dark:text-slate-400">
                        Status
                      </TableHead>
                      <TableHead className="text-center dark:text-slate-400">
                        Placements
                      </TableHead>
                      <TableHead className="hidden lg:table-cell dark:text-slate-400">
                        Dates
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredCampaigns.map((campaign) => (
                      <TableRow
                        key={campaign.id}
                        className="dark:border-slate-800"
                      >
                        <TableCell>
                          <Link
                            href={`/campaigns/${campaign.id}`}
                            className="font-medium hover:text-cyan-600 dark:text-white dark:hover:text-cyan-400 transition-colors"
                          >
                            {campaign.name}
                          </Link>
                          <p className="text-xs text-slate-500 dark:text-slate-400 sm:hidden">
                            {campaign.client_name}
                          </p>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">
                          <Link
                            href={`/clients/${campaign.client}`}
                            className="text-slate-600 dark:text-slate-400 hover:text-cyan-600 dark:hover:text-cyan-400"
                          >
                            {campaign.client_name}
                          </Link>
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                          <div className="flex flex-wrap gap-1">
                            {campaign.keywords_list.slice(0, 2).map((kw, i) => (
                              <Badge
                                key={i}
                                variant="secondary"
                                className="text-xs"
                              >
                                {kw}
                              </Badge>
                            ))}
                            {campaign.keywords_list.length > 2 && (
                              <Badge variant="outline" className="text-xs">
                                +{campaign.keywords_list.length - 2}
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={STATUS_COLORS[campaign.status]}>
                            <span className="hidden sm:inline">
                              {campaign.status_display}
                            </span>
                            <span className="sm:hidden">
                              {campaign.status_display.slice(0, 3)}
                            </span>
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center dark:text-slate-300">
                          {campaign.placements_count}
                        </TableCell>
                        <TableCell className="text-slate-500 dark:text-slate-400 text-sm hidden lg:table-cell">
                          {campaign.start_date
                            ? `${campaign.start_date}${
                                campaign.end_date
                                  ? ` - ${campaign.end_date}`
                                  : ""
                              }`
                            : "-"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 sm:py-12">
              <Megaphone className="h-10 w-10 sm:h-12 sm:w-12 mx-auto mb-3 text-slate-300 dark:text-slate-600" />
              <p className="text-slate-500 dark:text-slate-400 font-medium">
                No campaigns found
              </p>
              <p className="text-slate-400 dark:text-slate-500 text-sm mt-1">
                {searchTerm || statusFilter !== "all"
                  ? "Try adjusting your filters"
                  : "Create a campaign from a client page"}
              </p>
              <Button asChild className="mt-4">
                <Link href="/clients">Go to Clients</Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
