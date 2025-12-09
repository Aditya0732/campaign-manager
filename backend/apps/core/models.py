"""
Core models for Campaign Manager.

Defines the main entities:
- Client: Company/business being served
- Campaign: Marketing campaign with goals and keywords
- ContentPlacement: Individual content pieces across platforms
"""
from django.db import models


class Client(models.Model):
    """
    Represents a client company that Social Booster Media works with.
    """
    name = models.CharField(max_length=255)
    website = models.URLField(blank=True, null=True)
    industry = models.CharField(max_length=255, blank=True, null=True)
    notes = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Client'
        verbose_name_plural = 'Clients'

    def __str__(self):
        return self.name


class Campaign(models.Model):
    """
    Marketing campaign linked to a client.
    Tracks keywords, goals, and time period.
    """
    STATUS_CHOICES = [
        ('planned', 'Planned'),
        ('active', 'Active'),
        ('completed', 'Completed'),
        ('on_hold', 'On Hold'),
    ]

    client = models.ForeignKey(
        Client, 
        on_delete=models.CASCADE, 
        related_name='campaigns'
    )
    name = models.CharField(max_length=255)
    target_keywords = models.TextField(
        help_text='Comma-separated list of target keywords'
    )
    goal = models.TextField(blank=True, null=True)
    status = models.CharField(
        max_length=20, 
        choices=STATUS_CHOICES, 
        default='planned'
    )
    start_date = models.DateField(blank=True, null=True)
    end_date = models.DateField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Campaign'
        verbose_name_plural = 'Campaigns'

    def __str__(self):
        return f"{self.name} ({self.client.name})"
    
    @property
    def keywords_list(self):
        """Returns keywords as a list."""
        if not self.target_keywords:
            return []
        return [kw.strip() for kw in self.target_keywords.split(',') if kw.strip()]


class ContentPlacement(models.Model):
    """
    Individual content placement on a platform.
    Tracks where content is posted/engaged and its performance.
    """
    PLATFORM_CHOICES = [
        ('youtube', 'YouTube'),
        ('reddit', 'Reddit'),
    ]

    STATUS_CHOICES = [
        ('planned', 'Planned'),
        ('in_progress', 'In Progress'),
        ('live', 'Live'),
        ('rejected', 'Rejected'),
    ]

    PLACEMENT_TYPE_CHOICES = [
        ('comment', 'Comment'),
        ('post', 'Post'),
        ('reply', 'Reply'),
        ('article', 'Article'),
        ('review', 'Review'),
    ]

    campaign = models.ForeignKey(
        Campaign, 
        on_delete=models.CASCADE, 
        related_name='placements'
    )
    platform = models.CharField(max_length=20, choices=PLATFORM_CHOICES)
    title = models.CharField(max_length=500)
    target_url = models.URLField(max_length=2000)
    placement_type = models.CharField(
        max_length=50, 
        choices=PLACEMENT_TYPE_CHOICES,
        default='comment'
    )
    status = models.CharField(
        max_length=20, 
        choices=STATUS_CHOICES, 
        default='planned'
    )
    
    # Performance metrics
    impressions = models.IntegerField(default=0)
    clicks = models.IntegerField(default=0)
    engagements = models.IntegerField(default=0)
    
    notes = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    planned_at = models.DateTimeField(blank=True, null=True)
    went_live_at = models.DateTimeField(blank=True, null=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Content Placement'
        verbose_name_plural = 'Content Placements'

    def __str__(self):
        return f"{self.platform} - {self.title[:50]}"
