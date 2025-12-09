"""
Management command to seed the database with real sample data.

Uses actual YouTube videos and Reddit threads for demonstration purposes.
"""
from django.core.management.base import BaseCommand
from apps.core.models import Client, Campaign, ContentPlacement
from datetime import date, timedelta
import random


class Command(BaseCommand):
    help = 'Seeds the database with real sample data for demonstration'

    def handle(self, *args, **options):
        self.stdout.write('Seeding database with real data...')
        
        # Clear existing data
        self.stdout.write('  Clearing existing data...')
        ContentPlacement.objects.all().delete()
        Campaign.objects.all().delete()
        Client.objects.all().delete()
        
        # Create clients
        clients_data = [
            {
                'name': 'TechStartup Inc',
                'website': 'https://example.com',
                'industry': 'Technology',
                'notes': 'B2B SaaS company focusing on developer tools and productivity.',
            },
            {
                'name': 'HealthyLife Wellness',
                'website': 'https://example.com',
                'industry': 'Health & Wellness',
                'notes': 'Wellness brand promoting healthy lifestyle and nutrition.',
            },
            {
                'name': 'FinanceWise Solutions',
                'website': 'https://example.com',
                'industry': 'FinTech',
                'notes': 'Personal finance app helping users manage budgets and investments.',
            },
        ]
        
        clients = []
        for data in clients_data:
            client = Client.objects.create(**data)
            clients.append(client)
            self.stdout.write(f'  Created client: {client.name}')
        
        # Real YouTube videos (popular tech/business/wellness videos)
        real_youtube_videos = [
            # Tech/Programming
            {
                'title': 'How I Would Learn To Code (If I Could Start Over)',
                'url': 'https://www.youtube.com/watch?v=k9WqpQp8VSU',
                'platform': 'youtube',
            },
            {
                'title': 'The BEST Programming Language For Beginners in 2024',
                'url': 'https://www.youtube.com/watch?v=gR7rMuK0TCU',
                'platform': 'youtube',
            },
            {
                'title': 'I Built an AI App in 10 Minutes',
                'url': 'https://www.youtube.com/watch?v=TRjq7t2Ms5I',
                'platform': 'youtube',
            },
            {
                'title': 'React in 100 Seconds',
                'url': 'https://www.youtube.com/watch?v=Tn6-PIqc4UM',
                'platform': 'youtube',
            },
            {
                'title': 'Python for Beginners - Learn Python in 1 Hour',
                'url': 'https://www.youtube.com/watch?v=kqtD5dpn9C8',
                'platform': 'youtube',
            },
            # Finance/Business
            {
                'title': 'How To Manage Your Money (50/30/20 Rule)',
                'url': 'https://www.youtube.com/watch?v=HQzoZfc3GwQ',
                'platform': 'youtube',
            },
            {
                'title': 'Warren Buffett: How To Invest For Beginners',
                'url': 'https://www.youtube.com/watch?v=gFQNPmLKj1k',
                'platform': 'youtube',
            },
            {
                'title': 'The Psychology of Money - Morgan Housel',
                'url': 'https://www.youtube.com/watch?v=TJDcGv9OH4Q',
                'platform': 'youtube',
            },
            # Health/Wellness
            {
                'title': 'The Science of How to Optimize Testosterone & Estrogen',
                'url': 'https://www.youtube.com/watch?v=qJXKhu5UZwk',
                'platform': 'youtube',
            },
            {
                'title': 'What Happens To Your Body When You Start Exercising',
                'url': 'https://www.youtube.com/watch?v=E_gFeOhMBrY',
                'platform': 'youtube',
            },
            {
                'title': 'How To Build Muscle And Lose Fat At The Same Time',
                'url': 'https://www.youtube.com/watch?v=rkv1fpWLy0Q',
                'platform': 'youtube',
            },
            {
                'title': 'The BEST Stretching Routine For Flexibility',
                'url': 'https://www.youtube.com/watch?v=g_tea8ZNk5A',
                'platform': 'youtube',
            },
        ]
        
        # Real Reddit threads - using subreddit homepages and wiki pages (always safe)
        real_reddit_threads = [
            # Programming/Tech - Subreddit main pages and wikis
            {
                'title': 'r/learnprogramming - Learning Programming Community',
                'url': 'https://www.reddit.com/r/learnprogramming/',
                'platform': 'reddit',
            },
            {
                'title': 'r/webdev - Web Development Discussion',
                'url': 'https://www.reddit.com/r/webdev/',
                'platform': 'reddit',
            },
            {
                'title': 'r/cscareerquestions - CS Career Advice',
                'url': 'https://www.reddit.com/r/cscareerquestions/',
                'platform': 'reddit',
            },
            {
                'title': 'r/programming - Programming News & Discussion',
                'url': 'https://www.reddit.com/r/programming/',
                'platform': 'reddit',
            },
            # Personal Finance - Subreddit main pages
            {
                'title': 'r/personalfinance - Personal Finance Community',
                'url': 'https://www.reddit.com/r/personalfinance/',
                'platform': 'reddit',
            },
            {
                'title': 'r/financialindependence - FIRE Movement',
                'url': 'https://www.reddit.com/r/financialindependence/',
                'platform': 'reddit',
            },
            {
                'title': 'r/investing - Investment Discussion',
                'url': 'https://www.reddit.com/r/investing/',
                'platform': 'reddit',
            },
            # Health/Fitness - Subreddit main pages
            {
                'title': 'r/Fitness - Fitness & Exercise Community',
                'url': 'https://www.reddit.com/r/Fitness/',
                'platform': 'reddit',
            },
            {
                'title': 'r/loseit - Weight Loss Support',
                'url': 'https://www.reddit.com/r/loseit/',
                'platform': 'reddit',
            },
            {
                'title': 'r/MealPrepSunday - Meal Prep Ideas',
                'url': 'https://www.reddit.com/r/MealPrepSunday/',
                'platform': 'reddit',
            },
        ]
        
        # Create campaigns and placements
        campaigns_data = [
            {
                'client': clients[0],  # TechStartup Inc
                'name': 'Developer Tools Awareness Campaign',
                'target_keywords': 'programming, coding, developer tools, productivity',
                'goal': 'Increase brand awareness among developers and promote our developer tools.',
                'status': 'active',
                'start_date': date.today() - timedelta(days=30),
                'end_date': date.today() + timedelta(days=60),
                'placements': [
                    {'video': real_youtube_videos[0], 'type': 'comment', 'status': 'live'},
                    {'video': real_youtube_videos[1], 'type': 'comment', 'status': 'live'},
                    {'video': real_youtube_videos[2], 'type': 'comment', 'status': 'planned'},
                    {'video': real_youtube_videos[3], 'type': 'comment', 'status': 'in_progress'},
                    {'thread': real_reddit_threads[0], 'type': 'comment', 'status': 'live'},
                    {'thread': real_reddit_threads[1], 'type': 'comment', 'status': 'live'},
                    {'thread': real_reddit_threads[2], 'type': 'reply', 'status': 'planned'},
                    {'thread': real_reddit_threads[3], 'type': 'comment', 'status': 'in_progress'},
                ],
            },
            {
                'client': clients[1],  # HealthyLife Wellness
                'name': 'Wellness Community Engagement',
                'target_keywords': 'health, wellness, fitness, nutrition, lifestyle',
                'goal': 'Build community presence and engage with health-conscious audiences.',
                'status': 'active',
                'start_date': date.today() - timedelta(days=15),
                'end_date': date.today() + timedelta(days=75),
                'placements': [
                    {'video': real_youtube_videos[8], 'type': 'comment', 'status': 'live'},
                    {'video': real_youtube_videos[9], 'type': 'comment', 'status': 'live'},
                    {'video': real_youtube_videos[10], 'type': 'reply', 'status': 'planned'},
                    {'video': real_youtube_videos[11], 'type': 'comment', 'status': 'in_progress'},
                    {'thread': real_reddit_threads[7], 'type': 'comment', 'status': 'live'},
                    {'thread': real_reddit_threads[8], 'type': 'reply', 'status': 'live'},
                    {'thread': real_reddit_threads[9], 'type': 'comment', 'status': 'planned'},
                ],
            },
            {
                'client': clients[2],  # FinanceWise Solutions
                'name': 'Personal Finance Education',
                'target_keywords': 'personal finance, budgeting, investing, money management',
                'goal': 'Educate young professionals about personal finance and promote our app.',
                'status': 'active',
                'start_date': date.today() - timedelta(days=7),
                'end_date': date.today() + timedelta(days=90),
                'placements': [
                    {'video': real_youtube_videos[5], 'type': 'comment', 'status': 'live'},
                    {'video': real_youtube_videos[6], 'type': 'comment', 'status': 'in_progress'},
                    {'video': real_youtube_videos[7], 'type': 'reply', 'status': 'planned'},
                    {'thread': real_reddit_threads[4], 'type': 'comment', 'status': 'live'},
                    {'thread': real_reddit_threads[5], 'type': 'reply', 'status': 'live'},
                    {'thread': real_reddit_threads[6], 'type': 'comment', 'status': 'planned'},
                ],
            },
        ]
        
        placement_count = 0
        for camp_data in campaigns_data:
            placements_info = camp_data.pop('placements')
            campaign = Campaign.objects.create(**camp_data)
            self.stdout.write(f'  Created campaign: {campaign.name}')
            
            for p_info in placements_info:
                if 'video' in p_info:
                    source = p_info['video']
                else:
                    source = p_info['thread']
                
                # Generate realistic metrics for live placements
                if p_info['status'] == 'live':
                    impressions = random.randint(5000, 50000)
                    clicks = random.randint(int(impressions * 0.02), int(impressions * 0.08))
                    engagements = random.randint(int(clicks * 0.1), int(clicks * 0.3))
                elif p_info['status'] == 'in_progress':
                    impressions = random.randint(500, 5000)
                    clicks = random.randint(int(impressions * 0.01), int(impressions * 0.05))
                    engagements = random.randint(0, int(clicks * 0.2))
                else:
                    impressions = 0
                    clicks = 0
                    engagements = 0
                
                ContentPlacement.objects.create(
                    campaign=campaign,
                    platform=source['platform'],
                    title=source['title'],
                    target_url=source['url'],
                    placement_type=p_info['type'],
                    status=p_info['status'],
                    impressions=impressions,
                    clicks=clicks,
                    engagements=engagements,
                )
                placement_count += 1
        
        # Summary
        total_clients = Client.objects.count()
        total_campaigns = Campaign.objects.count()
        total_placements = ContentPlacement.objects.count()
        
        youtube_count = ContentPlacement.objects.filter(platform='youtube').count()
        reddit_count = ContentPlacement.objects.filter(platform='reddit').count()
        
        self.stdout.write(self.style.SUCCESS(f'''
Database seeded successfully with REAL data!
  - Clients: {total_clients}
  - Campaigns: {total_campaigns}
  - Placements: {total_placements}

Breakdown by platform:
  - YouTube: {youtube_count}
  - Reddit: {reddit_count}

All URLs are real and will redirect to actual content!
'''))
