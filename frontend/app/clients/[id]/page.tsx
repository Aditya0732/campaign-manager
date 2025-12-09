"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Plus,
  ExternalLink,
  Megaphone,
  MoreHorizontal,
  Pencil,
  Trash2,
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
import { CampaignForm } from "@/components/forms/CampaignForm";
import { useClient } from "@/services/clients";
import {
  useCampaigns,
  useCreateCampaign,
  useUpdateCampaign,
  useDeleteCampaign,
} from "@/services/campaigns";
import { toast } from "sonner";
import type { Campaign } from "@/lib/types";

const STATUS_COLORS: Record<string, string> = {
  planned: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  active:
    "bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300",
  completed: "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300",
  on_hold:
    "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/50 dark:text-yellow-300",
};

export default function ClientDetailPage() {
  const params = useParams();
  const clientId = Number(params.id);

  const [isCreateCampaignOpen, setIsCreateCampaignOpen] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState<Campaign | null>(null);

  const { data: client, isLoading: clientLoading } = useClient(clientId);
  const { data: campaigns, isLoading: campaignsLoading } =
    useCampaigns(clientId);

  const createCampaignMutation = useCreateCampaign();
  const updateCampaignMutation = useUpdateCampaign();
  const deleteCampaignMutation = useDeleteCampaign();

  const handleCreateCampaign = async (data: Partial<Campaign>) => {
    try {
      await createCampaignMutation.mutateAsync(data);
      setIsCreateCampaignOpen(false);
      toast.success("Campaign created successfully");
    } catch {
      toast.error("Failed to create campaign");
    }
  };

  const handleUpdateCampaign = async (data: Partial<Campaign>) => {
    if (!editingCampaign) return;
    try {
      await updateCampaignMutation.mutateAsync({
        id: editingCampaign.id,
        data,
      });
      setEditingCampaign(null);
      toast.success("Campaign updated successfully");
    } catch {
      toast.error("Failed to update campaign");
    }
  };

  const handleDeleteCampaign = async (campaign: Campaign) => {
    if (
      !confirm(
        `Are you sure you want to delete "${campaign.name}"? This will also delete all associated placements.`
      )
    ) {
      return;
    }
    try {
      await deleteCampaignMutation.mutateAsync(campaign.id);
      toast.success("Campaign deleted successfully");
    } catch {
      toast.error("Failed to delete campaign");
    }
  };

  if (clientLoading) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <Skeleton className="h-8 w-48 mb-4" />
        <Skeleton className="h-4 w-96 mb-8" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      </div>
    );
  }

  if (!client) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="text-center py-12">
          <p className="text-slate-500 dark:text-slate-400">Client not found</p>
          <Button asChild className="mt-4">
            <Link href="/clients">Back to Clients</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="mb-6 sm:mb-8">
        <Button variant="ghost" size="sm" asChild className="mb-4">
          <Link href="/clients">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Clients
          </Link>
        </Button>

        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              {client.name}
            </h1>
            <div className="flex flex-wrap items-center gap-2 sm:gap-4 mt-2 text-slate-500 dark:text-slate-400 text-sm">
              {client.industry && <span>{client.industry}</span>}
              {client.website && (
                <a
                  href={client.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-cyan-600 hover:text-cyan-700 dark:text-cyan-400 dark:hover:text-cyan-300"
                >
                  <span className="truncate max-w-[200px]">
                    {client.website.replace(/^https?:\/\//, "")}
                  </span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
            {client.notes && (
              <p className="text-slate-600 dark:text-slate-300 mt-3 max-w-2xl text-sm">
                {client.notes}
              </p>
            )}
          </div>
          <Button
            onClick={() => setIsCreateCampaignOpen(true)}
            className="w-full sm:w-auto cursor-pointer"
          >
            <Plus className="h-4 w-4 mr-2" />
            New Campaign
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4 mb-6 sm:mb-8">
        <Card className="dark:bg-slate-900 dark:border-slate-800">
          <CardContent className="pt-4 sm:pt-6">
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Total Campaigns
            </p>
            <p className="text-xl sm:text-2xl font-bold dark:text-white">
              {client.campaigns_count}
            </p>
          </CardContent>
        </Card>
        <Card className="dark:bg-slate-900 dark:border-slate-800">
          <CardContent className="pt-4 sm:pt-6">
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Total Placements
            </p>
            <p className="text-xl sm:text-2xl font-bold dark:text-white">
              {client.total_placements}
            </p>
          </CardContent>
        </Card>
        <Card className="dark:bg-slate-900 dark:border-slate-800">
          <CardContent className="pt-4 sm:pt-6">
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Active
            </p>
            <p className="text-xl sm:text-2xl font-bold dark:text-white">
              {campaigns?.filter((c) => c.status === "active").length || 0}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Campaigns */}
      <Card className="dark:bg-slate-900 dark:border-slate-800">
        <CardHeader>
          <CardTitle className="text-base sm:text-lg dark:text-white">
            Campaigns
          </CardTitle>
        </CardHeader>
        <CardContent>
          {campaignsLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : campaigns && campaigns.length > 0 ? (
            <div className="overflow-x-auto -mx-4 sm:mx-0">
              <div className="min-w-[600px] sm:min-w-0 px-4 sm:px-0">
                <Table>
                  <TableHeader>
                    <TableRow className="dark:border-slate-800">
                      <TableHead className="dark:text-slate-400">
                        Campaign
                      </TableHead>
                      <TableHead className="hidden sm:table-cell dark:text-slate-400">
                        Keywords
                      </TableHead>
                      <TableHead className="dark:text-slate-400">
                        Status
                      </TableHead>
                      <TableHead className="text-center dark:text-slate-400">
                        Placements
                      </TableHead>
                      <TableHead className="hidden md:table-cell dark:text-slate-400">
                        Dates
                      </TableHead>
                      <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {campaigns.map((campaign) => (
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
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">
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
                            {campaign.status_display}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center dark:text-slate-300">
                          {campaign.placements_count}
                        </TableCell>
                        <TableCell className="text-slate-500 dark:text-slate-400 text-sm hidden md:table-cell">
                          {campaign.start_date
                            ? `${campaign.start_date}${
                                campaign.end_date
                                  ? ` - ${campaign.end_date}`
                                  : ""
                              }`
                            : "-"}
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem asChild>
                                <Link href={`/campaigns/${campaign.id}`}>
                                  View Details
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => setEditingCampaign(campaign)}
                              >
                                <Pencil className="h-4 w-4 mr-2" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleDeleteCampaign(campaign)}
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
              <Megaphone className="h-10 w-10 sm:h-12 sm:w-12 mx-auto mb-3 text-slate-300 dark:text-slate-600" />
              <p className="text-slate-500 dark:text-slate-400 font-medium">
                No campaigns yet
              </p>
              <p className="text-slate-400 dark:text-slate-500 text-sm mt-1">
                Create your first campaign for this client
              </p>
              <Button
                className="mt-4 cursor-pointer"
                onClick={() => setIsCreateCampaignOpen(true)}
              >
                <Plus className="h-4 w-4 mr-2" />
                Create Campaign
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Campaign Dialog */}
      <Dialog
        open={isCreateCampaignOpen}
        onOpenChange={setIsCreateCampaignOpen}
      >
        <DialogContent className="max-w-[95vw] sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Create New Campaign</DialogTitle>
          </DialogHeader>
          <CampaignForm
            clientId={clientId}
            onSubmit={handleCreateCampaign}
            onCancel={() => setIsCreateCampaignOpen(false)}
            isLoading={createCampaignMutation.isPending}
          />
        </DialogContent>
      </Dialog>

      {/* Edit Campaign Dialog */}
      <Dialog
        open={!!editingCampaign}
        onOpenChange={() => setEditingCampaign(null)}
      >
        <DialogContent className="max-w-[95vw] sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Campaign</DialogTitle>
          </DialogHeader>
          {editingCampaign && (
            <CampaignForm
              clientId={clientId}
              initialData={editingCampaign}
              onSubmit={handleUpdateCampaign}
              onCancel={() => setEditingCampaign(null)}
              isLoading={updateCampaignMutation.isPending}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
