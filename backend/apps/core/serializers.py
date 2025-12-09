"""
DRF Serializers for Campaign Manager models.
"""
from rest_framework import serializers
from .models import Client, Campaign, ContentPlacement


class ContentPlacementSerializer(serializers.ModelSerializer):
    """Serializer for ContentPlacement model."""
    
    platform_display = serializers.SerializerMethodField()
    status_display = serializers.SerializerMethodField()
    placement_type_display = serializers.SerializerMethodField()

    class Meta:
        model = ContentPlacement
        fields = [
            'id', 'campaign', 'platform', 'platform_display',
            'title', 'target_url', 'placement_type', 'placement_type_display',
            'status', 'status_display', 'impressions', 'clicks', 'engagements',
            'notes', 'created_at', 'updated_at', 'planned_at', 'went_live_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def get_platform_display(self, obj):
        return obj.get_platform_display() if obj.platform else ''
    
    def get_status_display(self, obj):
        return obj.get_status_display() if obj.status else ''
    
    def get_placement_type_display(self, obj):
        return obj.get_placement_type_display() if obj.placement_type else ''


class CampaignSerializer(serializers.ModelSerializer):
    """Serializer for Campaign model."""
    
    status_display = serializers.CharField(
        source='get_status_display', 
        read_only=True
    )
    client_name = serializers.CharField(
        source='client.name', 
        read_only=True
    )
    keywords_list = serializers.ListField(
        child=serializers.CharField(),
        read_only=True
    )
    placements_count = serializers.SerializerMethodField()

    class Meta:
        model = Campaign
        fields = [
            'id', 'client', 'client_name', 'name', 'target_keywords',
            'keywords_list', 'goal', 'status', 'status_display',
            'start_date', 'end_date', 'created_at', 'updated_at',
            'placements_count'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_placements_count(self, obj):
        return obj.placements.count()


class CampaignDetailSerializer(CampaignSerializer):
    """Extended serializer with placements included."""
    
    placements = ContentPlacementSerializer(many=True, read_only=True)

    class Meta(CampaignSerializer.Meta):
        fields = CampaignSerializer.Meta.fields + ['placements']


class ClientSerializer(serializers.ModelSerializer):
    """Serializer for Client model."""
    
    campaigns_count = serializers.SerializerMethodField()
    total_placements = serializers.SerializerMethodField()

    class Meta:
        model = Client
        fields = [
            'id', 'name', 'website', 'industry', 'notes',
            'created_at', 'updated_at', 'campaigns_count', 'total_placements'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_campaigns_count(self, obj):
        return obj.campaigns.count()

    def get_total_placements(self, obj):
        return ContentPlacement.objects.filter(campaign__client=obj).count()


class ClientDetailSerializer(ClientSerializer):
    """Extended serializer with campaigns included."""
    
    campaigns = CampaignSerializer(many=True, read_only=True)

    class Meta(ClientSerializer.Meta):
        fields = ClientSerializer.Meta.fields + ['campaigns']


class DashboardSummarySerializer(serializers.Serializer):
    """Serializer for dashboard summary data."""
    
    placements_by_platform = serializers.ListField(
        child=serializers.DictField()
    )
    placements_by_status = serializers.ListField(
        child=serializers.DictField()
    )
    recent_placements = ContentPlacementSerializer(many=True)
    total_clients = serializers.IntegerField()
    total_campaigns = serializers.IntegerField()
    total_placements = serializers.IntegerField()
    active_campaigns = serializers.IntegerField()

