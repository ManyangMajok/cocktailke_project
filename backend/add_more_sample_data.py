import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'cocktailke.settings')
django.setup()

from django.contrib.auth.models import User
from core.models import Venue, MenuItem, HappyHour, UserProfile

def create_more_sample_data():
    # Create venues for other cities
    venues_data = [
        {
            'name': "Pirates Beach Bar",
            'city': "Mombasa", 
            'area': "Nyali",
            'venue_type': "beach_bar",
            'price_tier': 2,
            'latitude': -4.0435,
            'longitude': 39.6682,
            'image_url': "https://images.unsplash.com/photo-1536599018102-9f803368e191?auto=format&fit=crop&q=80&w=600",
            'description': "Beachfront cocktails with ocean views",
            'tags': ['beach', 'casual', 'sunset'],
            'status': 'verified'
        },
        {
            'name': "Lakeside Lounge",
            'city': "Kisumu",
            'area': "Kibuye", 
            'venue_type': "lounge",
            'price_tier': 2,
            'latitude': -0.1022,
            'longitude': 34.7617,
            'image_url': "https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&q=80&w=600",
            'description': "Overlooking Lake Victoria with signature cocktails",
            'tags': ['lake view', 'relaxed', 'sunsets'],
            'status': 'verified'
        },
        {
            'name': "Rift Valley Pub",
            'city': "Nakuru", 
            'area': "Milimani",
            'venue_type': "pub",
            'price_tier': 1,
            'latitude': -0.3031,
            'longitude': 36.0665,
            'image_url': "https://images.unsplash.com/photo-1572116469696-31de0f17cc34?auto=format&fit=crop&q=80&w=600",
            'description': "Cozy pub with local craft beers and cocktails",
            'tags': ['pub', 'local', 'affordable'],
            'status': 'verified'
        }
    ]
    
    # Get or create test user
    user, created = User.objects.get_or_create(
        username='testowner',
        defaults={'email': 'owner@cocktailke.com'}
    )
    
    for venue_data in venues_data:
        venue, created = Venue.objects.get_or_create(
            name=venue_data['name'],
            city=venue_data['city'],
            defaults={
                'owner': user,
                'area': venue_data['area'],
                'venue_type': venue_data['venue_type'],
                'price_tier': venue_data['price_tier'],
                'latitude': venue_data['latitude'],
                'longitude': venue_data['longitude'],
                'image_url': venue_data['image_url'],
                'description': venue_data['description'],
                'tags': venue_data['tags'],
                'status': venue_data['status']
            }
        )
        
        # Create happy hour if venue was created
        if created:
            HappyHour.objects.create(
                venue=venue,
                is_active=True,
                days=['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
                start_time='17:00:00',
                end_time='19:00:00',
                description="Happy Hour Specials",
                deal_type='percentage',
                deal_value='20%'
            )
            
            # Create menu items
            MenuItem.objects.create(
                venue=venue,
                name=f"Signature {venue_data['city']} Cocktail",
                description=f"Local specialty from {venue_data['city']}",
                price=800.00,
                category='cocktail',
                is_signature=True
            )
    
    print("Additional sample data created successfully!")
    print("Added venues in Mombasa, Kisumu, and Nakuru")

if __name__ == '__main__':
    create_more_sample_data()