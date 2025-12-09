"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ContentPlacement } from "@/lib/types";

interface PlacementFormProps {
  campaignId: number;
  initialData?: Partial<ContentPlacement>;
  onSubmit: (data: Partial<ContentPlacement>) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

const PLATFORM_OPTIONS = [
  { value: "youtube", label: "YouTube" },
  { value: "reddit", label: "Reddit" },
];

const STATUS_OPTIONS = [
  { value: "planned", label: "Planned" },
  { value: "in_progress", label: "In Progress" },
  { value: "live", label: "Live" },
  { value: "rejected", label: "Rejected" },
];

const PLACEMENT_TYPE_OPTIONS = [
  { value: "comment", label: "Comment" },
  { value: "post", label: "Post" },
  { value: "reply", label: "Reply" },
  { value: "article", label: "Article" },
  { value: "review", label: "Review" },
];

export function PlacementForm({
  campaignId,
  initialData,
  onSubmit,
  onCancel,
  isLoading,
}: PlacementFormProps) {
  const [formData, setFormData] = useState({
    platform: initialData?.platform || "youtube",
    title: initialData?.title || "",
    target_url: initialData?.target_url || "",
    placement_type: initialData?.placement_type || "comment",
    status: initialData?.status || "planned",
    impressions: initialData?.impressions || 0,
    clicks: initialData?.clicks || 0,
    engagements: initialData?.engagements || 0,
    notes: initialData?.notes || "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit({
      ...formData,
      campaign: campaignId,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="platform">Platform *</Label>
          <Select
            value={formData.platform}
            onValueChange={(value) =>
              setFormData({
                ...formData,
                platform: value as ContentPlacement["platform"],
              })
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Select platform" />
            </SelectTrigger>
            <SelectContent>
              {PLATFORM_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="placement_type">Placement Type</Label>
          <Select
            value={formData.placement_type}
            onValueChange={(value) =>
              setFormData({ ...formData, placement_type: value })
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent>
              {PLACEMENT_TYPE_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="title">Title *</Label>
        <Input
          id="title"
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          placeholder="Enter placement title or content title"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="target_url">Target URL *</Label>
        <Input
          id="target_url"
          type="url"
          value={formData.target_url}
          onChange={(e) =>
            setFormData({ ...formData, target_url: e.target.value })
          }
          placeholder="https://youtube.com/watch?v=... or https://reddit.com/r/..."
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="status">Status</Label>
        <Select
          value={formData.status}
          onValueChange={(value) =>
            setFormData({
              ...formData,
              status: value as ContentPlacement["status"],
            })
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Select status" />
          </SelectTrigger>
          <SelectContent>
            {STATUS_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="impressions">Impressions</Label>
          <Input
            id="impressions"
            type="number"
            min="0"
            value={formData.impressions}
            onChange={(e) =>
              setFormData({
                ...formData,
                impressions: parseInt(e.target.value) || 0,
              })
            }
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="clicks">Clicks</Label>
          <Input
            id="clicks"
            type="number"
            min="0"
            value={formData.clicks}
            onChange={(e) =>
              setFormData({
                ...formData,
                clicks: parseInt(e.target.value) || 0,
              })
            }
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="engagements">Engagements</Label>
          <Input
            id="engagements"
            type="number"
            min="0"
            value={formData.engagements}
            onChange={(e) =>
              setFormData({
                ...formData,
                engagements: parseInt(e.target.value) || 0,
              })
            }
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Notes</Label>
        <Textarea
          id="notes"
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          placeholder="Additional notes about this placement..."
          rows={2}
        />
      </div>

      <div className="flex justify-end gap-3 pt-4">
        <Button
          className="cursor-pointer"
          type="button"
          variant="outline"
          onClick={onCancel}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={
            isLoading || !formData.title.trim() || !formData.target_url.trim()
          }
          className="cursor-pointer"
        >
          {isLoading
            ? "Saving..."
            : initialData?.id
            ? "Update Placement"
            : "Add Placement"}
        </Button>
      </div>
    </form>
  );
}
