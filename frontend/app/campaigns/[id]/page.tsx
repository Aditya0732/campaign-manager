"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Plus,
  Youtube,
  ExternalLink,
  MoreHorizontal,
  Pencil,
  Trash2,
  Target,
  Search,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { PlacementForm } from "@/components/forms/PlacementForm";
import { YouTubeSearchModal } from "@/components/integrations/YouTubeSearchModal";
import { RedditSearchModal } from "@/components/integrations/RedditSearchModal";
import { useCampaign } from "@/services/campaigns";
import {
  usePlacements,
  useCreatePlacement,
  useUpdatePlacement,
  useDeletePlacement,
} from "@/services/placements";
import { toast } from "sonner";
import type { ContentPlacement, YouTubeVideo, RedditThread } from "@/lib/types";

const STATUS_COLORS: Record<string, string> = {
  planned: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  in_progress:
    "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300",
  live: "bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300",
  rejected: "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300",
  active:
    "bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300",
  completed: "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300",
  on_hold:
    "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/50 dark:text-yellow-300",
};

const PLATFORM_ICONS: Record<string, React.ReactNode> = {
  youtube: <Youtube className="h-4 w-4 text-red-500" />,
  reddit: (
    <div className="h-4 w-4 rounded-full bg-orange-500 flex items-center justify-center">
      <span className="text-white text-[8px] font-bold">r/</span>
    </div>
  ),
};

export default function CampaignDetailPage() {
  const params = useParams();
  const campaignId = Number(params.id);

  const [isCreatePlacementOpen, setIsCreatePlacementOpen] = useState(false);
  const [editingPlacement, setEditingPlacement] =
    useState<ContentPlacement | null>(null);
  const [youtubeSearchOpen, setYoutubeSearchOpen] = useState(false);
  const [redditSearchOpen, setRedditSearchOpen] = useState(false);

  const { data: campaign, isLoading: campaignLoading } =
    useCampaign(campaignId);
  const { data: placements, isLoading: placementsLoading } = usePlacements({
    campaign: campaignId,
  });

  const createPlacementMutation = useCreatePlacement();
  const updatePlacementMutation = useUpdatePlacement();
  const deletePlacementMutation = useDeletePlacement();

  const handleCreatePlacement = async (data: Partial<ContentPlacement>) => {
    try {
      await createPlacementMutation.mutateAsync(data);
      setIsCreatePlacementOpen(false);
      toast.success("Placement added successfully");
    } catch {
      toast.error("Failed to add placement");
    }
  };

  const handleUpdatePlacement = async (data: Partial<ContentPlacement>) => {
    if (!editingPlacement) return;
    try {
      await updatePlacementMutation.mutateAsync({
        id: editingPlacement.id,
        data,
      });
      setEditingPlacement(null);
      toast.success("Placement updated successfully");
    } catch {
      toast.error("Failed to update placement");
    }
  };

  const handleDeletePlacement = async (placement: ContentPlacement) => {
    if (!confirm("Are you sure you want to delete this placement?")) {
      return;
    }
    try {
      await deletePlacementMutation.mutateAsync(placement.id);
      toast.success("Placement deleted successfully");
    } catch {
      toast.error("Failed to delete placement");
    }
  };

  const handleYouTubeSelect = async (video: YouTubeVideo) => {
    try {
      await createPlacementMutation.mutateAsync({
        campaign: campaignId,
        platform: "youtube",
        title: video.title,
        target_url: video.url,
        placement_type: "comment",
        status: "planned",
      });
      setYoutubeSearchOpen(false);
      toast.success("YouTube placement added");
    } catch {
      toast.error("Failed to add placement");
    }
  };

  const handleRedditSelect = async (thread: RedditThread) => {
    try {
      await createPlacementMutation.mutateAsync({
        campaign: campaignId,
        platform: "reddit",
        title: thread.title,
        target_url: thread.url,
        placement_type: "comment",
        status: "planned",
      });
      setRedditSearchOpen(false);
      toast.success("Reddit placement added");
    } catch {
      toast.error("Failed to add placement");
    }
  };

  const firstKeyword = campaign?.keywords_list?.[0] || "";

  if (campaignLoading) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <Skeleton className="h-8 w-48 mb-4" />
        <Skeleton className="h-4 w-96 mb-8" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-8">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-20 sm:h-24" />
          ))}
        </div>
      </div>
    );
  }

  if (!campaign) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="text-center py-12">
          <p className="text-slate-500 dark:text-slate-400">
            Campaign not found
          </p>
          <Button asChild className="mt-4">
            <Link href="/campaigns">Back to Campaigns</Link>
          </Button>
        </div>
      </div>
    );
  }

  const youtubePlacements =
    placements?.filter((p) => p.platform === "youtube") || [];
  const redditPlacements =
    placements?.filter((p) => p.platform === "reddit") || [];
  const livePlacements = placements?.filter((p) => p.status === "live") || [];

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="mb-6 sm:mb-8">
        <Button variant="ghost" size="sm" asChild className="mb-4">
          <Link href={`/clients/${campaign.client}`}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">
              Back to {campaign.client_name}
            </span>
            <span className="sm:hidden">Back</span>
          </Link>
        </Button>

        <div className="flex flex-col gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                {campaign.name}
              </h1>
              <Badge className={STATUS_COLORS[campaign.status]}>
                {campaign.status_display}
              </Badge>
            </div>
            <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">
              Client: {campaign.client_name}
            </p>
            <div className="flex flex-wrap gap-2 mt-3">
              {campaign.keywords_list.map((kw, i) => (
                <Badge key={i} variant="secondary" className="text-xs">
                  {kw}
                </Badge>
              ))}
            </div>
            {campaign.goal && (
              <p className="text-slate-600 dark:text-slate-300 mt-3 max-w-2xl text-sm">
                {campaign.goal}
              </p>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-2">
            <Button
              variant="outline"
              onClick={() => setYoutubeSearchOpen(true)}
              className="w-full sm:w-auto"
              size="sm"
            >
              <Youtube className="h-4 w-4 mr-2 text-red-500" />
              <span className="hidden sm:inline">Find YouTube Videos</span>
              <span className="sm:hidden">YouTube</span>
            </Button>
            <Button
              variant="outline"
              onClick={() => setRedditSearchOpen(true)}
              className="w-full sm:w-auto"
              size="sm"
            >
              <div className="h-4 w-4 rounded-full bg-orange-500 flex items-center justify-center mr-2">
                <span className="text-white text-[8px] font-bold">r/</span>
              </div>
              <span className="hidden sm:inline">Find Reddit Threads</span>
              <span className="sm:hidden">Reddit</span>
            </Button>
            <Button
              onClick={() => setIsCreatePlacementOpen(true)}
              className="w-full sm:w-auto"
              size="sm"
            >
              <Plus className="h-4 w-4 mr-2" />
              <span className="hidden sm:inline">Add Placement</span>
              <span className="sm:hidden">Add</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
        <Card className="dark:bg-slate-900 dark:border-slate-800">
          <CardContent className="pt-4 sm:pt-6">
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Total Placements
            </p>
            <p className="text-xl sm:text-2xl font-bold dark:text-white">
              {placements?.length || 0}
            </p>
          </CardContent>
        </Card>
        <Card className="dark:bg-slate-900 dark:border-slate-800">
          <CardContent className="pt-4 sm:pt-6">
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Live
            </p>
            <p className="text-xl sm:text-2xl font-bold text-green-600 dark:text-green-400">
              {livePlacements.length}
            </p>
          </CardContent>
        </Card>
        <Card className="dark:bg-slate-900 dark:border-slate-800">
          <CardContent className="pt-4 sm:pt-6">
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              YouTube
            </p>
            <p className="text-xl sm:text-2xl font-bold text-red-500">
              {youtubePlacements.length}
            </p>
          </CardContent>
        </Card>
        <Card className="dark:bg-slate-900 dark:border-slate-800">
          <CardContent className="pt-4 sm:pt-6">
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Reddit
            </p>
            <p className="text-xl sm:text-2xl font-bold text-orange-500">
              {redditPlacements.length}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Placements */}
      <Card className="dark:bg-slate-900 dark:border-slate-800">
        <CardHeader>
          <CardTitle className="text-base sm:text-lg dark:text-white">
            Placements
          </CardTitle>
        </CardHeader>
        <CardContent>
          {placementsLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : placements && placements.length > 0 ? (
            <div className="overflow-x-auto -mx-4 sm:mx-0">
              <div className="min-w-[500px] sm:min-w-0 px-4 sm:px-0">
                <Table>
                  <TableHeader>
                    <TableRow className="dark:border-slate-800">
                      <TableHead className="w-10 sm:w-12 dark:text-slate-400">
                        Platform
                      </TableHead>
                      <TableHead className="dark:text-slate-400">
                        Title
                      </TableHead>
                      <TableHead className="hidden sm:table-cell dark:text-slate-400">
                        Type
                      </TableHead>
                      <TableHead className="dark:text-slate-400">
                        Status
                      </TableHead>
                      <TableHead className="text-right hidden md:table-cell dark:text-slate-400">
                        Impressions
                      </TableHead>
                      <TableHead className="text-right hidden lg:table-cell dark:text-slate-400">
                        Clicks
                      </TableHead>
                      <TableHead className="text-right hidden lg:table-cell dark:text-slate-400">
                        Engagements
                      </TableHead>
                      <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {placements.map((placement) => (
                      <TableRow
                        key={placement.id}
                        className="dark:border-slate-800"
                      >
                        <TableCell>
                          {PLATFORM_ICONS[placement.platform]}
                        </TableCell>
                        <TableCell>
                          <a
                            href={placement.target_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium hover:text-cyan-600 dark:text-white dark:hover:text-cyan-400 flex items-center gap-1 max-w-[120px] sm:max-w-xs lg:max-w-md"
                          >
                            <span className="truncate">{placement.title}</span>
                            <ExternalLink className="h-3 w-3 shrink-0" />
                          </a>
                        </TableCell>
                        <TableCell className="text-slate-500 dark:text-slate-400 hidden sm:table-cell">
                          {placement.placement_type_display}
                        </TableCell>
                        <TableCell>
                          <Badge className={STATUS_COLORS[placement.status]}>
                            <span className="hidden sm:inline">
                              {placement.status_display}
                            </span>
                            <span className="sm:hidden">
                              {placement.status_display.slice(0, 4)}
                            </span>
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right hidden md:table-cell dark:text-slate-300">
                          {placement.impressions.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right hidden lg:table-cell dark:text-slate-300">
                          {placement.clicks.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right hidden lg:table-cell dark:text-slate-300">
                          {placement.engagements.toLocaleString()}
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onClick={() => setEditingPlacement(placement)}
                              >
                                <Pencil className="h-4 w-4 mr-2" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleDeletePlacement(placement)}
                                className="text-red-600 dark:text-red-400"
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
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
              <p className="text-slate-500 dark:text-slate-400 font-medium">
                No placements yet
              </p>
              <p className="text-slate-400 dark:text-slate-500 text-sm mt-1">
                Add placements manually or search YouTube/Reddit
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-2 mt-4">
                <Button
                  variant="outline"
                  onClick={() => setYoutubeSearchOpen(true)}
                  size="sm"
                >
                  <Youtube className="h-4 w-4 mr-2 text-red-500" />
                  Search YouTube
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setRedditSearchOpen(true)}
                  size="sm"
                >
                  <Search className="h-4 w-4 mr-2" />
                  Search Reddit
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Placement Dialog */}
      <Dialog
        open={isCreatePlacementOpen}
        onOpenChange={setIsCreatePlacementOpen}
      >
        <DialogContent className="max-w-[95vw] sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Add Manual Placement</DialogTitle>
          </DialogHeader>
          <PlacementForm
            campaignId={campaignId}
            onSubmit={handleCreatePlacement}
            onCancel={() => setIsCreatePlacementOpen(false)}
            isLoading={createPlacementMutation.isPending}
          />
        </DialogContent>
      </Dialog>

      {/* Edit Placement Dialog */}
      <Dialog
        open={!!editingPlacement}
        onOpenChange={() => setEditingPlacement(null)}
      >
        <DialogContent className="max-w-[95vw] sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Placement</DialogTitle>
          </DialogHeader>
          {editingPlacement && (
            <PlacementForm
              campaignId={campaignId}
              initialData={editingPlacement}
              onSubmit={handleUpdatePlacement}
              onCancel={() => setEditingPlacement(null)}
              isLoading={updatePlacementMutation.isPending}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* YouTube Search Modal */}
      <YouTubeSearchModal
        open={youtubeSearchOpen}
        onClose={() => setYoutubeSearchOpen(false)}
        initialQuery={firstKeyword}
        onSelectVideo={handleYouTubeSelect}
      />

      {/* Reddit Search Modal */}
      <RedditSearchModal
        open={redditSearchOpen}
        onClose={() => setRedditSearchOpen(false)}
        initialQuery={firstKeyword}
        onSelectThread={handleRedditSelect}
      />
    </div>
  );
}
