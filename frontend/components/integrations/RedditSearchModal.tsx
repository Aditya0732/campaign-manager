"use client";

import { useState } from "react";
import {
  Search,
  MessageSquare,
  ArrowUp,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { searchReddit } from "@/services/integrations";
import type { RedditThread } from "@/lib/types";

interface RedditSearchModalProps {
  open: boolean;
  onClose: () => void;
  initialQuery?: string;
  onSelectThread: (thread: RedditThread) => void;
}

const SORT_OPTIONS = [
  { value: "relevance", label: "Relevance" },
  { value: "hot", label: "Hot" },
  { value: "top", label: "Top" },
  { value: "new", label: "New" },
  { value: "comments", label: "Most Comments" },
];

const TIME_OPTIONS = [
  { value: "day", label: "24 Hours" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
  { value: "year", label: "Year" },
  { value: "all", label: "All Time" },
];

export function RedditSearchModal({
  open,
  onClose,
  initialQuery = "",
  onSelectThread,
}: RedditSearchModalProps) {
  const [query, setQuery] = useState(initialQuery);
  const [sort, setSort] = useState("relevance");
  const [time, setTime] = useState("all");
  const [results, setResults] = useState<RedditThread[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async () => {
    if (!query.trim()) return;

    setIsLoading(true);
    setError(null);
    setHasSearched(true);

    try {
      const response = await searchReddit(query, 15, sort, time);
      setResults(response.results);
      if (response.error) {
        setError(response.error);
      }
    } catch {
      setError("Failed to search Reddit. Please try again.");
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

  const formatTimeAgo = (timestamp: number): string => {
    const seconds = Math.floor(Date.now() / 1000 - timestamp);
    if (seconds < 60) return "just now";
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    if (seconds < 2592000) return `${Math.floor(seconds / 86400)}d ago`;
    return `${Math.floor(seconds / 2592000)}mo ago`;
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-[95vw] sm:max-w-3xl max-h-[90vh] sm:max-h-[85vh] overflow-hidden flex flex-col dark:bg-slate-900 dark:border-slate-800">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base sm:text-lg dark:text-white">
            <div className="h-4 w-4 sm:h-5 sm:w-5 rounded-full bg-orange-500 flex items-center justify-center">
              <span className="text-white text-[8px] sm:text-xs font-bold">
                r/
              </span>
            </div>
            Search Reddit Threads
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-3 py-2">
          <div className="flex flex-col sm:flex-row gap-2">
            <Input
              placeholder="Search for threads..."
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

          <div className="flex flex-col sm:flex-row gap-2">
            <Select value={sort} onValueChange={setSort}>
              <SelectTrigger className="w-full sm:w-36 dark:bg-slate-800 dark:border-slate-700">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                {SORT_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={time} onValueChange={setTime}>
              <SelectTrigger className="w-full sm:w-36 dark:bg-slate-800 dark:border-slate-700">
                <SelectValue placeholder="Time" />
              </SelectTrigger>
              <SelectContent>
                {TIME_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 px-3 sm:px-4 py-2 rounded-lg text-sm">
            {error}
          </div>
        )}

        <div className="flex-1 overflow-y-auto space-y-2 pr-1 sm:pr-2">
          {isLoading && (
            <>
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="p-3 border dark:border-slate-700 rounded-lg space-y-2"
                >
                  <Skeleton className="h-4 sm:h-5 w-full" />
                  <Skeleton className="h-3 sm:h-4 w-1/3" />
                  <Skeleton className="h-3 sm:h-4 w-1/2" />
                </div>
              ))}
            </>
          )}

          {!isLoading &&
            results.map((thread) => (
              <div
                key={thread.id}
                className="p-3 border dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
              >
                <div className="flex flex-col sm:flex-row justify-between items-start gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <Badge variant="secondary" className="text-xs">
                        {thread.subreddit_prefixed}
                      </Badge>
                      {thread.link_flair_text && (
                        <Badge
                          variant="outline"
                          className="text-xs hidden sm:inline-flex"
                        >
                          {thread.link_flair_text}
                        </Badge>
                      )}
                    </div>
                    <h4 className="font-medium text-sm line-clamp-2 mb-1 dark:text-white">
                      {thread.title}
                    </h4>
                    {thread.selftext_preview && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-2 hidden sm:block">
                        {thread.selftext_preview}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs text-slate-500 dark:text-slate-400">
                      <span className="flex items-center gap-1">
                        <ArrowUp className="h-3 w-3" />
                        {formatNumber(thread.score)}
                      </span>
                      <span className="flex items-center gap-1">
                        <MessageSquare className="h-3 w-3" />
                        {formatNumber(thread.num_comments)}
                      </span>
                      <span className="hidden sm:inline">
                        by u/{thread.author}
                      </span>
                      <span>{formatTimeAgo(thread.created_utc)}</span>
                    </div>
                  </div>
                  <div className="flex sm:flex-col gap-2 w-full sm:w-auto">
                    <Button
                      size="sm"
                      onClick={() => onSelectThread(thread)}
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
                        href={thread.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <ExternalLink className="h-3 w-3 mr-1" />
                        View
                      </a>
                    </Button>
                  </div>
                </div>
              </div>
            ))}

          {!isLoading && hasSearched && results.length === 0 && !error && (
            <div className="text-center py-8 text-slate-500 dark:text-slate-400 text-sm">
              No threads found. Try a different search term.
            </div>
          )}

          {!hasSearched && !isLoading && (
            <div className="text-center py-8 text-slate-500 dark:text-slate-400 text-sm">
              Enter a search term to find Reddit threads for engagement
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
