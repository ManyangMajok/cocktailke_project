from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Venue, HappyHour, MenuItem, Review, UserProfile, CheckIn

class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserProfile
        fields = ['role', 'avatar_url', 'bio', 'location', 'favorite_categories', 
                 'review_count', 'checkin_count', 'created_at']

class UserSerializer(serializers.ModelSerializer):
    profile = UserProfileSerializer(read_only=True)
    
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'profile']

class ReviewSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.username', read_only=True)
    user_avatar = serializers.SerializerMethodField()
    
    class Meta:
        model = Review
        fields = ['id', 'user_name', 'user_avatar', 'rating', 'title', 'text', 
                 'cocktail_quality', 'service', 'ambiance', 'value', 
                 'helpful_count', 'created_at']

    def get_user_avatar(self, obj):
        return obj.user.profile.avatar_url if hasattr(obj.user, 'profile') else None

class MenuItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = MenuItem
        fields = ['id', 'name', 'description', 'price', 'category', 
                 'image_url', 'is_available', 'is_signature']

class HappyHourSerializer(serializers.ModelSerializer):
    is_active_now = serializers.SerializerMethodField()
    
    class Meta:
        model = HappyHour
        fields = ['is_active', 'is_active_now', 'days', 'start_time', 
                 'end_time', 'description', 'deal_type', 'deal_value']

    def get_is_active_now(self, obj):
        # Logic to check if happy hour is currently active
        import datetime
        now = datetime.datetime.now().time()
        today = datetime.datetime.now().strftime('%A').lower()
        
        return (obj.is_active and 
                today in obj.days and 
                obj.start_time <= now <= obj.end_time)

class VenueSerializer(serializers.ModelSerializer):
    happy_hour_data = HappyHourSerializer(source='happy_hour', read_only=True)
    menu_items = MenuItemSerializer(many=True, read_only=True)
    reviews = ReviewSerializer(many=True, read_only=True)
    rating = serializers.FloatField(source='average_rating', read_only=True)
    review_count = serializers.IntegerField(read_only=True)
    busy_status = serializers.SerializerMethodField()
    owner_name = serializers.CharField(source='owner.username', read_only=True, allow_null=True)
    
    # Map to frontend field names
    type = serializers.CharField(source='venue_type')
    price = serializers.IntegerField(source='price_tier')
    lat = serializers.FloatField(source='latitude')
    long = serializers.FloatField(source='longitude')
    image = serializers.URLField(source='image_url')
    
    class Meta:
        model = Venue
        fields = [
            'id', 'name', 'city', 'area', 'type', 'price', 'rating', 
            'lat', 'long', 'image', 'cover_image_url', 'tags', 'status',
            'happy_hour_data', 'menu_items', 'reviews', 'review_count',
            'busy_status', 'owner_name', 'description', 'address',
            'phone', 'website', 'instagram', 'opening_hours',
            'view_count', 'created_at'
        ]

    def get_busy_status(self, obj):
        # Calculate busy status based on recent check-ins
        from django.utils import timezone
        from datetime import timedelta
        
        recent_checkins = obj.checkins.filter(
            created_at__gte=timezone.now() - timedelta(hours=2)
        ).count()
        
        if recent_checkins > 20:
            return "Very Busy"
        elif recent_checkins > 10:
            return "Busy"
        elif recent_checkins > 5:
            return "Moderate"
        else:
            return "Quiet"

class CheckInSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.username', read_only=True)
    venue_name = serializers.CharField(source='venue.name', read_only=True)
    
    class Meta:
        model = CheckIn
        fields = ['id', 'user_name', 'venue_name', 'note', 'created_at']