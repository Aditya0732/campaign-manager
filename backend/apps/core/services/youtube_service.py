"""
YouTube Data API integration service.

Provides search functionality for finding relevant YouTube videos
that could be targets for engagement campaigns.
"""
import logging
from typing import Optional
import requests
from django.conf import settings

logger = logging.getLogger(__name__)

YOUTUBE_SEARCH_URL = 'https://www.googleapis.com/youtube/v3/search'
YOUTUBE_VIDEOS_URL = 'https://www.googleapis.com/youtube/v3/videos'


def search_youtube_videos(
    query: str, 
    max_results: int = 10
) -> dict:
    """
    Search YouTube videos by query string.
    
    Args:
        query: Search term for finding videos
        max_results: Maximum number of results (1-50)
    
    Returns:
        dict with 'results' list and optional 'error' message
    """
    api_key = settings.YOUTUBE_API_KEY
    
    if not api_key:
        return {
            'results': [],
            'error': 'YouTube API key not configured. Please set YOUTUBE_API_KEY in environment.'
        }
    
    max_results = min(max(1, max_results), 50)
    
    try:
        search_params = {
            'part': 'snippet',
            'q': query,
            'type': 'video',
            'maxResults': max_results,
            'key': api_key,
            'order': 'relevance',
        }
        
        response = requests.get(YOUTUBE_SEARCH_URL, params=search_params, timeout=10)
        response.raise_for_status()
        search_data = response.json()
        
        if 'error' in search_data:
            error_msg = search_data['error'].get('message', 'Unknown YouTube API error')
            logger.error(f"YouTube API error: {error_msg}")
            return {'results': [], 'error': error_msg}
        
        video_ids = [item['id']['videoId'] for item in search_data.get('items', [])]
        
        if not video_ids:
            return {'results': [], 'error': None}
        
        stats = _get_video_statistics(video_ids, api_key)
        
        results = []
        for item in search_data.get('items', []):
            video_id = item['id']['videoId']
            snippet = item.get('snippet', {})
            video_stats = stats.get(video_id, {})
            
            results.append({
                'video_id': video_id,
                'title': snippet.get('title', ''),
                'description': snippet.get('description', '')[:200],
                'channel': snippet.get('channelTitle', ''),
                'channel_id': snippet.get('channelId', ''),
                'published_at': snippet.get('publishedAt', ''),
                'thumbnail': snippet.get('thumbnails', {}).get('medium', {}).get('url', ''),
                'url': f'https://www.youtube.com/watch?v={video_id}',
                'view_count': int(video_stats.get('viewCount', 0)),
                'like_count': int(video_stats.get('likeCount', 0)),
                'comment_count': int(video_stats.get('commentCount', 0)),
            })
        
        return {'results': results, 'error': None}
        
    except requests.Timeout:
        logger.error("YouTube API request timed out")
        return {'results': [], 'error': 'Request timed out. Please try again.'}
    except requests.RequestException as e:
        logger.error(f"YouTube API request failed: {e}")
        return {'results': [], 'error': f'Failed to connect to YouTube API: {str(e)}'}
    except Exception as e:
        logger.exception(f"Unexpected error in YouTube search: {e}")
        return {'results': [], 'error': 'An unexpected error occurred.'}


def _get_video_statistics(video_ids: list, api_key: str) -> dict:
    """
    Fetch statistics for multiple videos.
    
    Args:
        video_ids: List of YouTube video IDs
        api_key: YouTube Data API key
    
    Returns:
        Dict mapping video_id to statistics
    """
    if not video_ids:
        return {}
    
    try:
        params = {
            'part': 'statistics',
            'id': ','.join(video_ids),
            'key': api_key,
        }
        
        response = requests.get(YOUTUBE_VIDEOS_URL, params=params, timeout=10)
        response.raise_for_status()
        data = response.json()
        
        stats = {}
        for item in data.get('items', []):
            stats[item['id']] = item.get('statistics', {})
        
        return stats
        
    except Exception as e:
        logger.warning(f"Failed to fetch video statistics: {e}")
        return {}

