from django.db import models
from django.contrib.auth.models import User
from django.core.validators import MinValueValidator, MaxValueValidator
from django.utils import timezone

class UserProfile(models.Model):
    ROLE_CHOICES = [
        ('guest', 'Guest'),
        ('owner', 'Venue Owner'),
        ('admin', 'Administrator'),
    ]

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='guest')
    
    # Profile details
    avatar_url = models.URLField(max_length=500, blank=True, default='')
    bio = models.TextField(blank=True, default='')
    location = models.CharField(max_length=100, blank=True, default='')
    
    # Preferences
    favorite_categories = models.JSONField(default=list)
    notification_settings = models.JSONField(default=dict)
    
    # Stats
    review_count = models.PositiveIntegerField(default=0)
    checkin_count = models.PositiveIntegerField(default=0)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.user.username} - {self.role}"

class Venue(models.Model):
    CITY_CHOICES = [
        ('Nairobi', 'Nairobi'),
        ('Mombasa', 'Mombasa'),
        ('Kisumu', 'Kisumu'),
        ('Diani', 'Diani'),
        ('Nakuru', 'Nakuru'),
        ('Naivasha', 'Naivasha'),
        ('Nanyuki', 'Nanyuki'),
        ('Eldoret', 'Eldoret'),
        ('Watamu', 'Watamu'),
    ]

    VENUE_TYPE_CHOICES = [
        ('speakeasy', 'Speakeasy'),
        ('rooftop', 'Rooftop Bar'),
        ('club', 'Night Club'),
        ('lounge', 'Lounge'),
        ('hotel_bar', 'Hotel Bar'),
        ('beach_bar', 'Beach Bar'),
        ('restaurant', 'Restaurant'),
        ('pub', 'Pub'),
    ]

    STATUS_CHOICES = [
        ('pending', 'Pending Verification'),
        ('verified', 'Verified'),
        ('rejected', 'Rejected'),
    ]

    PRICE_CHOICES = [
        (1, 'KES 300-600'),
        (2, 'KES 600-1200'),
        (3, 'KES 1200-2500'),
        (4, 'KES 2500+'),
    ]

    owner = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='venues')
    name = models.CharField(max_length=100)
    city = models.CharField(max_length=50, choices=CITY_CHOICES)
    area = models.CharField(max_length=100)
    venue_type = models.CharField(max_length=50, choices=VENUE_TYPE_CHOICES)
    price_tier = models.IntegerField(choices=PRICE_CHOICES, validators=[MinValueValidator(1), MaxValueValidator(4)])
    
    # Location Data
    latitude = models.FloatField(default=0.0)
    longitude = models.FloatField(default=0.0)
    address = models.TextField(blank=True, default='')
    
    # Media
    image_url = models.URLField(max_length=500, blank=True, default='')
    cover_image_url = models.URLField(max_length=500, blank=True, default='')
    
    # Details
    description = models.TextField(blank=True, default='')
    tags = models.JSONField(default=list)
    opening_hours = models.JSONField(default=dict)
    
    # Contact
    phone = models.CharField(max_length=20, blank=True, default='')
    website = models.URLField(blank=True, default='')
    instagram = models.CharField(max_length=100, blank=True, default='')
    
    # Status
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    is_active = models.BooleanField(default=True)
    
    # Analytics
    view_count = models.PositiveIntegerField(default=0)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.name} ({self.city})"

    @property
    def average_rating(self):
        reviews = self.reviews.all()
        if not reviews:
            return 0
        return round(sum(r.rating for r in reviews) / len(reviews), 1)

    @property
    def review_count(self):
        return self.reviews.count()

class HappyHour(models.Model):
    venue = models.OneToOneField(Venue, on_delete=models.CASCADE, related_name='happy_hour')
    is_active = models.BooleanField(default=False)
    days = models.JSONField(default=list)
    start_time = models.TimeField(default='17:00:00')
    end_time = models.TimeField(default='19:00:00')
    description = models.CharField(max_length=200, default='Happy Hour Specials')
    
    # Special deals
    deal_type = models.CharField(max_length=50, choices=[
        ('percentage', 'Percentage Off'),
        ('fixed_price', 'Fixed Price'),
        ('buy_one_get_one', 'Buy One Get One'),
        ('free_item', 'Free Item'),
    ], default='percentage')
    deal_value = models.CharField(max_length=100, default='20%')
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Happy Hour - {self.venue.name}"

class MenuItem(models.Model):
    CATEGORY_CHOICES = [
        ('cocktail', 'Cocktail'),
        ('beer', 'Beer'),
        ('wine', 'Wine'),
        ('spirit', 'Spirit'),
        ('soft_drink', 'Soft Drink'),
        ('food', 'Food'),
        ('special', 'Special'),
    ]

    venue = models.ForeignKey(Venue, on_delete=models.CASCADE, related_name='menu_items')
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True, default='')
    price = models.DecimalField(max_digits=8, decimal_places=2)
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES)
    image_url = models.URLField(max_length=500, blank=True, default='')
    is_available = models.BooleanField(default=True)
    is_signature = models.BooleanField(default=False)
    
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['category', 'name']

    def __str__(self):
        return f"{self.name} - {self.venue.name}"

class Review(models.Model):
    venue = models.ForeignKey(Venue, on_delete=models.CASCADE, related_name='reviews')
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='reviews')
    rating = models.IntegerField(validators=[MinValueValidator(1), MaxValueValidator(5)])
    title = models.CharField(max_length=100, blank=True, default='')
    text = models.TextField()
    
    # Review aspects (1-5)
    cocktail_quality = models.IntegerField(validators=[MinValueValidator(1), MaxValueValidator(5)], null=True, blank=True)
    service = models.IntegerField(validators=[MinValueValidator(1), MaxValueValidator(5)], null=True, blank=True)
    ambiance = models.IntegerField(validators=[MinValueValidator(1), MaxValueValidator(5)], null=True, blank=True)
    value = models.IntegerField(validators=[MinValueValidator(1), MaxValueValidator(5)], null=True, blank=True)
    
    helpful_count = models.PositiveIntegerField(default=0)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        unique_together = ['venue', 'user']

    def __str__(self):
        return f"{self.rating}★ - {self.venue.name} by {self.user.username}"

class CheckIn(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='checkins')
    venue = models.ForeignKey(Venue, on_delete=models.CASCADE, related_name='checkins')
    note = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.username} at {self.venue.name}"