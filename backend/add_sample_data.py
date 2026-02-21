import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'cocktailke.settings')
django.setup()

from django.contrib.auth.models import User
from core.models import Venue, MenuItem, HappyHour, UserProfile

def create_sample_data():
    # Create test user
    user, created = User.objects.get_or_create(
        username='testowner',
        defaults={'email': 'owner@cocktailke.com'}
    )
    if created:
        user.set_password('testpass123')
        user.save()
    
    # Create user profile
    profile, created = UserProfile.objects.get_or_create(
        user=user,
        defaults={'role': 'owner'}
    )
    
    # Create sample venue
    venue = Venue.objects.create(
        owner=user,
        name="Hero Bar",
        city="Nairobi",
        area="Westlands",
        venue_type="speakeasy",
        price_tier=3,
        latitude=-1.2580,
        longitude=36.7799,
        image_url="https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&q=80&w=600",
        description="Premium cocktail bar with craft mixology",
        tags=['craft cocktails', 'luxury', 'date night'],
        status='verified'
    )
    
    # Create happy hour
    HappyHour.objects.create(
        venue=venue,
        is_active=True,
        days=['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
        start_time='16:00:00',
        end_time='19:00:00',
        description="2-for-1 Signature Cocktails",
        deal_type='buy_one_get_one',
        deal_value='2-for-1'
    )
    
    # Create menu items
    MenuItem.objects.create(
        venue=venue,
        name="Superhero Dawa",
        description="Kenyan classic with a modern twist",
        price=1200.00,
        category='cocktail',
        is_signature=True
    )
    
    MenuItem.objects.create(
        venue=venue,
        name="Negroni Sbagliato",
        description="Italian classic with prosecco",
        price=1400.00,
        category='cocktail'
    )
    
    print("Sample data created successfully!")
    print(f"Venue: {venue.name}")
    print(f"Username: testowner")
    print(f"Password: testpass123")

if __name__ == '__main__':
    create_sample_data()