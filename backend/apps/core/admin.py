"""
Django Admin configuration for Campaign Manager models.
"""
from django.contrib import admin
from .models import Client, Campaign, ContentPlacement


@admin.register(Client)
class ClientAdmin(admin.ModelAdmin):
    list_display = ['name', 'industry', 'website', 'created_at']
    list_filter = ['industry', 'created_at']
    search_fields = ['name', 'industry', 'notes']
    ordering = ['-created_at']


@admin.register(Campaign)
class CampaignAdmin(admin.ModelAdmin):
    list_display = ['name', 'client', 'status', 'start_date', 'end_date', 'created_at']
    list_filter = ['status', 'client', 'created_at']
    search_fields = ['name', 'target_keywords', 'goal', 'client__name']
    ordering = ['-created_at']
    date_hierarchy = 'created_at'


@admin.register(ContentPlacement)
class ContentPlacementAdmin(admin.ModelAdmin):
    list_display = ['title', 'campaign', 'platform', 'status', 'created_at']
    list_filter = ['platform', 'status', 'campaign__client', 'created_at']
    search_fields = ['title', 'target_url', 'notes', 'campaign__name']
    ordering = ['-created_at']
    date_hierarchy = 'created_at'
