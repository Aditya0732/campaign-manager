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
import type { Campaign } from "@/lib/types";

interface CampaignFormProps {
  clientId: number;
  initialData?: Partial<Campaign>;
  onSubmit: (data: Partial<Campaign>) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

const STATUS_OPTIONS = [
  { value: "planned", label: "Planned" },
  { value: "active", label: "Active" },
  { value: "completed", label: "Completed" },
  { value: "on_hold", label: "On Hold" },
];

export function CampaignForm({
  clientId,
  initialData,
  onSubmit,
  onCancel,
  isLoading,
}: CampaignFormProps) {
  const [formData, setFormData] = useState({
    name: initialData?.name || "",
    target_keywords: initialData?.target_keywords || "",
    goal: initialData?.goal || "",
    status: initialData?.status || "planned",
    start_date: initialData?.start_date || "",
    end_date: initialData?.end_date || "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit({
      ...formData,
      client: clientId,
      start_date: formData.start_date || undefined,
      end_date: formData.end_date || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Campaign Name *</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="Enter campaign name"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="target_keywords">Target Keywords *</Label>
        <Textarea
          id="target_keywords"
          value={formData.target_keywords}
          onChange={(e) =>
            setFormData({ ...formData, target_keywords: e.target.value })
          }
          placeholder="Enter keywords separated by commas (e.g., SEO tools, content marketing, backlinks)"
          rows={2}
          required
        />
        <p className="text-xs text-slate-500">Separate keywords with commas</p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="goal">Campaign Goal</Label>
        <Textarea
          id="goal"
          value={formData.goal}
          onChange={(e) => setFormData({ ...formData, goal: e.target.value })}
          placeholder="What is the objective of this campaign?"
          rows={2}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="status">Status</Label>
        <Select
          value={formData.status}
          onValueChange={(value) =>
            setFormData({ ...formData, status: value as Campaign["status"] })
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

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="start_date">Start Date</Label>
          <Input
            id="start_date"
            type="date"
            value={formData.start_date}
            onChange={(e) =>
              setFormData({ ...formData, start_date: e.target.value })
            }
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="end_date">End Date</Label>
          <Input
            id="end_date"
            type="date"
            value={formData.end_date}
            onChange={(e) =>
              setFormData({ ...formData, end_date: e.target.value })
            }
          />
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          className="cursor-pointer"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={
            isLoading ||
            !formData.name.trim() ||
            !formData.target_keywords.trim()
          }
          className="cursor-pointer"
        >
          {isLoading
            ? "Saving..."
            : initialData?.id
            ? "Update Campaign"
            : "Create Campaign"}
        </Button>
      </div>
    </form>
  );
}
