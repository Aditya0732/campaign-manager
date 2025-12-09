export interface Client {
  id: number;
  name: string;
  website?: string;
  industry?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  campaigns_count: number;
  total_placements: number;
}

export interface Campaign {
  id: number;
  client: number;
  client_name: string;
  name: string;
  target_keywords: string;
  keywords_list: string[];
  goal?: string;
  status: "planned" | "active" | "completed" | "on_hold";
  status_display: string;
  start_date?: string;
  end_date?: string;
  created_at: string;
  updated_at: string;
  placements_count: number;
}

export interface ContentPlacement {
  id: number;
  campaign: number;
  platform: "youtube" | "reddit";
  platform_display: string;
  title: string;
  target_url: string;
  placement_type: string;
  placement_type_display: string;
  status: "planned" | "in_progress" | "live" | "rejected";
  status_display: string;
  impressions: number;
  clicks: number;
  engagements: number;
  notes?: string;
  created_at: string;
  updated_at: string;
  planned_at?: string;
  went_live_at?: string;
}

export interface DashboardSummary {
  placements_by_platform: { platform: string; count: number }[];
  placements_by_status: { status: string; count: number }[];
  recent_placements: ContentPlacement[];
  total_clients: number;
  total_campaigns: number;
  total_placements: number;
  active_campaigns: number;
}

export interface YouTubeVideo {
  video_id: string;
  title: string;
  description: string;
  channel: string;
  channel_id: string;
  published_at: string;
  thumbnail: string;
  url: string;
  view_count: number;
  like_count: number;
  comment_count: number;
}

export interface RedditThread {
  id: string;
  title: string;
  subreddit: string;
  subreddit_prefixed: string;
  author: string;
  score: number;
  upvote_ratio: number;
  num_comments: number;
  created_utc: number;
  permalink: string;
  url: string;
  is_self: boolean;
  selftext_preview: string;
  thumbnail: string;
  link_flair_text?: string;
}

export interface SearchResponse<T> {
  results: T[];
  error?: string;
}
