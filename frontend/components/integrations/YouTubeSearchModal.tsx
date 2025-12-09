"use client";

import { useState } from "react";
import {
  Search,
  Youtube,
  Eye,
  ThumbsUp,
  MessageCircle,
  ExternalLink,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { searchYouTube } from "@/services/integrations";
import type { YouTubeVideo } from "@/lib/types";

interface YouTubeSearchModalProps {
  open: boolean;
  onClose: () => void;
  initialQuery?: string;
  onSelectVideo: (video: YouTubeVideo) => void;
}

export function YouTubeSearchModal({
  open,
  onClose,
  initialQuery = "",
  onSelectVideo,
}: YouTubeSearchModalProps) {
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<YouTubeVideo[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async () => {
    if (!query.trim()) return;

    setIsLoading(true);
    setError(null);
    setHasSearched(true);

    try {
      const response = await searchYouTube(query, 10);
      setResults(response.results);
      if (response.error) {
        setError(response.error);
      }
    } catch {
      setError("Failed to search YouTube. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  const formatNumber = (num: number): string => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-[95vw] sm:max-w-3xl max-h-[90vh] sm:max-h-[85vh] overflow-hidden flex flex-col dark:bg-slate-900 dark:border-slate-800">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base sm:text-lg dark:text-white">
            <Youtube className="h-4 w-4 sm:h-5 sm:w-5 text-red-500" />
            Search YouTube Videos
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-col sm:flex-row gap-2 py-2">
          <Input
            placeholder="Search for videos..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 dark:bg-slate-800 dark:border-slate-700"
          />
          <Button
            onClick={handleSearch}
            disabled={isLoading || !query.trim()}
            className="w-full sm:w-auto"
          >
            <Search className="h-4 w-4 mr-2" />
            Search
          </Button>
        </div>

        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 px-3 sm:px-4 py-2 rounded-lg text-sm">
            {error}
          </div>
        )}

        <div className="flex-1 overflow-y-auto space-y-3 pr-1 sm:pr-2">
          {isLoading && (
            <>
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="flex gap-3 sm:gap-4 p-3 border dark:border-slate-700 rounded-lg"
                >
                  <Skeleton className="w-24 sm:w-40 h-16 sm:h-24 rounded" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 sm:h-5 w-full" />
                    <Skeleton className="h-3 sm:h-4 w-1/2" />
                    <Skeleton className="h-3 sm:h-4 w-1/3" />
                  </div>
                </div>
              ))}
            </>
          )}

          {!isLoading &&
            results.map((video) => (
              <div
                key={video.video_id}
                className="flex flex-col sm:flex-row gap-3 sm:gap-4 p-3 border dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
              >
                <picture className="shrink-0">
                  <img
                    src={video.thumbnail}
                    alt={video.title}
                    className="w-full sm:w-40 h-auto sm:h-24 object-cover rounded"
                  />
                </picture>
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-sm line-clamp-2 mb-1 dark:text-white">
                    {video.title}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
                    {video.channel}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs text-slate-500 dark:text-slate-400">
                    <span className="flex items-center gap-1">
                      <Eye className="h-3 w-3" />
                      {formatNumber(video.view_count)}
                    </span>
                    <span className="flex items-center gap-1">
                      <ThumbsUp className="h-3 w-3" />
                      {formatNumber(video.like_count)}
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageCircle className="h-3 w-3" />
                      {formatNumber(video.comment_count)}
                    </span>
                  </div>
                </div>
                <div className="flex sm:flex-col gap-2 mt-2 sm:mt-0">
                  <Button
                    size="sm"
                    onClick={() => onSelectVideo(video)}
                    className="flex-1 sm:flex-none whitespace-nowrap"
                  >
                    <Plus className="h-3 w-3 mr-1" />
                    Add
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    asChild
                    className="flex-1 sm:flex-none"
                  >
                    <a
                      href={video.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink className="h-3 w-3 mr-1" />
                      View
                    </a>
                  </Button>
                </div>
              </div>
            ))}

          {!isLoading && hasSearched && results.length === 0 && !error && (
            <div className="text-center py-8 text-slate-500 dark:text-slate-400 text-sm">
              No videos found. Try a different search term.
            </div>
          )}

          {!hasSearched && !isLoading && (
            <div className="text-center py-8 text-slate-500 dark:text-slate-400 text-sm">
              Enter a search term to find YouTube videos for engagement
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
