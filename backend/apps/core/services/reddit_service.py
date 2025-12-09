"""
Reddit search integration service.

Uses Reddit's public JSON API to find relevant threads
for engagement campaigns. No authentication required for basic search.
"""
import logging
from typing import Optional
import requests

logger = logging.getLogger(__name__)

REDDIT_SEARCH_URL = 'https://www.reddit.com/search.json'
USER_AGENT = 'CampaignManager/1.0 (Social Booster Media Internal Tool)'


def search_reddit_threads(
    query: str, 
    limit: int = 10,
    sort: str = 'relevance',
    time_filter: str = 'all'
) -> dict:
    """
    Search Reddit threads by query string.
    
    Args:
        query: Search term for finding threads
        limit: Maximum number of results (1-100)
        sort: Sort order - 'relevance', 'hot', 'top', 'new', 'comments'
        time_filter: Time filter - 'hour', 'day', 'week', 'month', 'year', 'all'
    
    Returns:
        dict with 'results' list and optional 'error' message
    """
    limit = min(max(1, limit), 100)
    
    valid_sorts = ['relevance', 'hot', 'top', 'new', 'comments']
    if sort not in valid_sorts:
        sort = 'relevance'
    
    valid_times = ['hour', 'day', 'week', 'month', 'year', 'all']
    if time_filter not in valid_times:
        time_filter = 'all'
    
    try:
        params = {
            'q': query,
            'limit': limit,
            'sort': sort,
            't': time_filter,
            'type': 'link',
        }
        
        headers = {
            'User-Agent': USER_AGENT,
        }
        
        response = requests.get(
            REDDIT_SEARCH_URL, 
            params=params, 
            headers=headers,
            timeout=10
        )
        response.raise_for_status()
        data = response.json()
        
        if 'error' in data:
            error_msg = data.get('message', 'Unknown Reddit API error')
            logger.error(f"Reddit API error: {error_msg}")
            return {'results': [], 'error': error_msg}
        
        results = []
        children = data.get('data', {}).get('children', [])
        
        for child in children:
            post = child.get('data', {})
            
            # Skip posts that are removed or deleted
            if post.get('removed_by_category') or post.get('selftext') == '[removed]':
                continue
            
            permalink = post.get('permalink', '')
            
            results.append({
                'id': post.get('id', ''),
                'title': post.get('title', ''),
                'subreddit': post.get('subreddit', ''),
                'subreddit_prefixed': post.get('subreddit_name_prefixed', ''),
                'author': post.get('author', '[deleted]'),
                'score': post.get('score', 0),
                'upvote_ratio': post.get('upvote_ratio', 0),
                'num_comments': post.get('num_comments', 0),
                'created_utc': post.get('created_utc', 0),
                'permalink': permalink,
                'url': f'https://www.reddit.com{permalink}' if permalink else '',
                'is_self': post.get('is_self', False),
                'selftext_preview': (post.get('selftext', '') or '')[:200],
                'thumbnail': post.get('thumbnail', ''),
                'link_flair_text': post.get('link_flair_text', ''),
            })
        
        return {'results': results, 'error': None}
        
    except requests.Timeout:
        logger.error("Reddit API request timed out")
        return {'results': [], 'error': 'Request timed out. Please try again.'}
    except requests.RequestException as e:
        logger.error(f"Reddit API request failed: {e}")
        return {'results': [], 'error': f'Failed to connect to Reddit: {str(e)}'}
    except Exception as e:
        logger.exception(f"Unexpected error in Reddit search: {e}")
        return {'results': [], 'error': 'An unexpected error occurred.'}

