"""
URL configuration for core app API endpoints.
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import (
    ClientViewSet, CampaignViewSet, ContentPlacementViewSet,
    DashboardSummaryView, YouTubeSearchView, RedditSearchView
)

router = DefaultRouter()
router.register(r'clients', ClientViewSet, basename='client')
router.register(r'campaigns', CampaignViewSet, basename='campaign')
router.register(r'placements', ContentPlacementViewSet, basename='placement')

urlpatterns = [
    path('', include(router.urls)),
    path('dashboard/summary/', DashboardSummaryView.as_view(), name='dashboard-summary'),
    path('integrations/youtube/search/', YouTubeSearchView.as_view(), name='youtube-search'),
    path('integrations/reddit/search/', RedditSearchView.as_view(), name='reddit-search'),
]

