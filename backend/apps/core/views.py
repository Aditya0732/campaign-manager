"""
API Views for Campaign Manager.

Provides REST endpoints for:
- Client CRUD operations
- Campaign CRUD operations  
- ContentPlacement CRUD operations
- Dashboard summary
- YouTube & Reddit search integrations
"""
from django.db.models import Count
from rest_framework import viewsets, status
from rest_framework.decorators import action, api_view
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Client, Campaign, ContentPlacement
from .serializers import (
    ClientSerializer, ClientDetailSerializer,
    CampaignSerializer, CampaignDetailSerializer,
    ContentPlacementSerializer
)
from .services import search_youtube_videos, search_reddit_threads


class ClientViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Client CRUD operations.
    
    list: Get all clients
    create: Create a new client
    retrieve: Get a single client with campaigns
    update: Update a client
    partial_update: Partially update a client
    destroy: Delete a client
    """
    queryset = Client.objects.all()
    
    def get_serializer_class(self):
        if self.action == 'retrieve':
            return ClientDetailSerializer
        return ClientSerializer


class CampaignViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Campaign CRUD operations.
    
    Supports filtering by client via query param: ?client=<client_id>
    """
    queryset = Campaign.objects.select_related('client').all()
    
    def get_serializer_class(self):
        if self.action == 'retrieve':
            return CampaignDetailSerializer
        return CampaignSerializer
    
    def get_queryset(self):
        queryset = super().get_queryset()
        client_id = self.request.query_params.get('client')
        if client_id:
            queryset = queryset.filter(client_id=client_id)
        return queryset
    
    @action(detail=True, methods=['get'])
    def placements(self, request, pk=None):
        """Get all placements for a specific campaign."""
        campaign = self.get_object()
        placements = campaign.placements.all()
        serializer = ContentPlacementSerializer(placements, many=True)
        return Response(serializer.data)


class ContentPlacementViewSet(viewsets.ModelViewSet):
    """
    ViewSet for ContentPlacement CRUD operations.
    
    Supports filtering by:
    - campaign: ?campaign=<campaign_id>
    - platform: ?platform=youtube|reddit
    - status: ?status=planned|in_progress|live|rejected
    """
    queryset = ContentPlacement.objects.select_related('campaign', 'campaign__client').all()
    serializer_class = ContentPlacementSerializer
    
    def get_queryset(self):
        queryset = super().get_queryset()
        
        campaign_id = self.request.query_params.get('campaign')
        if campaign_id:
            queryset = queryset.filter(campaign_id=campaign_id)
        
        platform = self.request.query_params.get('platform')
        if platform:
            queryset = queryset.filter(platform=platform)
        
        placement_status = self.request.query_params.get('status')
        if placement_status:
            queryset = queryset.filter(status=placement_status)
        
        return queryset


class DashboardSummaryView(APIView):
    """
    Dashboard summary endpoint.
    
    Returns aggregated statistics for the overview page:
    - Placements grouped by platform
    - Placements grouped by status
    - Recent placements
    - Totals for clients, campaigns, placements
    """
    
    def get(self, request):
        try:
            # Placements by platform
            platform_counts = (
                ContentPlacement.objects
                .values('platform')
                .annotate(count=Count('id'))
                .order_by('-count')
            )
            placements_by_platform = [
                {'platform': item['platform'], 'count': item['count']}
                for item in platform_counts
            ]
            
            # Placements by status
            status_counts = (
                ContentPlacement.objects
                .values('status')
                .annotate(count=Count('id'))
                .order_by('-count')
            )
            placements_by_status = [
                {'status': item['status'], 'count': item['count']}
                for item in status_counts
            ]
            
            # Recent placements (last 10)
            recent_placements = ContentPlacement.objects.select_related(
                'campaign', 'campaign__client'
            ).order_by('-created_at')[:10]
            recent_serializer = ContentPlacementSerializer(recent_placements, many=True)
            
            # Totals
            total_clients = Client.objects.count()
            total_campaigns = Campaign.objects.count()
            total_placements = ContentPlacement.objects.count()
            active_campaigns = Campaign.objects.filter(status='active').count()
            
            # Return response directly (data is already properly formatted)
            return Response({
                'placements_by_platform': placements_by_platform,
                'placements_by_status': placements_by_status,
                'recent_placements': recent_serializer.data,
                'total_clients': total_clients,
                'total_campaigns': total_campaigns,
                'total_placements': total_placements,
                'active_campaigns': active_campaigns,
            })
        except Exception as e:
            import traceback
            import logging
            logger = logging.getLogger(__name__)
            logger.error(f"Dashboard summary error: {str(e)}")
            logger.error(traceback.format_exc())
            return Response(
                {'error': f'Failed to load dashboard data: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class YouTubeSearchView(APIView):
    """
    YouTube video search integration.
    
    GET /api/integrations/youtube/search?query=<search_term>&max_results=10
    """
    
    def get(self, request):
        query = request.query_params.get('query', '').strip()
        
        if not query:
            return Response(
                {'error': 'Query parameter is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            max_results = int(request.query_params.get('max_results', 10))
        except ValueError:
            max_results = 10
        
        result = search_youtube_videos(query, max_results)
        
        if result.get('error') and not result.get('results'):
            return Response(result, status=status.HTTP_503_SERVICE_UNAVAILABLE)
        
        return Response(result)


class RedditSearchView(APIView):
    """
    Reddit thread search integration.
    
    GET /api/integrations/reddit/search?query=<search_term>&limit=10&sort=relevance&time=all
    """
    
    def get(self, request):
        query = request.query_params.get('query', '').strip()
        
        if not query:
            return Response(
                {'error': 'Query parameter is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            limit = int(request.query_params.get('limit', 10))
        except ValueError:
            limit = 10
        
        sort = request.query_params.get('sort', 'relevance')
        time_filter = request.query_params.get('time', 'all')
        
        result = search_reddit_threads(query, limit, sort, time_filter)
        
        if result.get('error') and not result.get('results'):
            return Response(result, status=status.HTTP_503_SERVICE_UNAVAILABLE)
        
        return Response(result)
