from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticatedOrReadOnly, IsAuthenticated, AllowAny
from django.db.models import Q, Count, Avg
from django.contrib.auth.models import User
from .models import Venue, MenuItem, Review, HappyHour, UserProfile, CheckIn
from .serializers import (VenueSerializer, MenuItemSerializer, ReviewSerializer, 
                          HappyHourSerializer, UserSerializer, CheckInSerializer,
                          UserProfileSerializer) # Added UserProfileSerializer here

class VenueViewSet(viewsets.ModelViewSet):
    queryset = Venue.objects.filter(is_active=True)
    serializer_class = VenueSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        queryset = Venue.objects.filter(is_active=True)
        
        # Filtering parameters
        city = self.request.query_params.get('city')
        area = self.request.query_params.get('area')
        venue_type = self.request.query_params.get('type')
        min_rating = self.request.query_params.get('min_rating')
        max_price = self.request.query_params.get('max_price')
        has_happy_hour = self.request.query_params.get('has_happy_hour')
        tags = self.request.query_params.getlist('tags')
        status_param = self.request.query_params.get('status')
        
        if city:
            queryset = queryset.filter(city__iexact=city)
        if area:
            queryset = queryset.filter(area__icontains=area)
        if venue_type:
            queryset = queryset.filter(venue_type=venue_type)
        if max_price:
            queryset = queryset.filter(price_tier__lte=int(max_price))
        if has_happy_hour == 'true':
            queryset = queryset.filter(happy_hour__is_active=True)
        if tags:
            queryset = queryset.filter(tags__overlap=tags)
        if status_param:
            queryset = queryset.filter(status=status_param)
            
        # Only show verified venues to non-owners
        if not self.request.user.is_authenticated:
            queryset = queryset.filter(status='verified')
        elif not hasattr(self.request.user, 'profile') or self.request.user.profile.role != 'owner':
            queryset = queryset.filter(status='verified')
            
        return queryset.select_related('happy_hour').prefetch_related('menu_items', 'reviews')

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)

    @action(detail=True, methods=['post'])
    def toggle_happy_hour(self, request, pk=None):
        venue = self.get_object()
        if venue.owner != request.user and not request.user.is_superuser:
            return Response({'error': 'Not authorized'}, status=403)

        hh, created = HappyHour.objects.get_or_create(venue=venue)
        hh.is_active = not hh.is_active
        hh.save()
        return Response({'status': 'updated', 'is_active': hh.is_active})

    @action(detail=True, methods=['post'])
    def check_in(self, request, pk=None):
        venue = self.get_object()
        note = request.data.get('note', '')
        
        checkin = CheckIn.objects.create(
            user=request.user,
            venue=venue,
            note=note
        )
        
        return Response({
            'message': f'Checked in at {venue.name}',
            'checkin': CheckInSerializer(checkin).data
        })

    @action(detail=False, methods=['get'])
    def cities(self, request):
        cities = Venue.objects.filter(status='verified').values_list('city', flat=True).distinct()
        return Response(list(cities))

class MenuItemViewSet(viewsets.ModelViewSet):
    serializer_class = MenuItemSerializer
    permission_classes = [IsAuthenticated]
    
    # Add queryset to fix the basename issue
    queryset = MenuItem.objects.all()

    def get_queryset(self):
        user = self.request.user
        if hasattr(user, 'profile') and user.profile.role == 'owner':
            return MenuItem.objects.filter(venue__owner=user)
        return MenuItem.objects.none()

    def perform_create(self, serializer):
        # Ensure owner only adds to their venues
        venue_id = self.request.data.get('venue')
        if venue_id:
            try:
                venue = Venue.objects.get(id=venue_id)
                if venue.owner != self.request.user:
                    return Response({'error': 'Not authorized'}, status=403)
                serializer.save()
            except Venue.DoesNotExist:
                return Response({'error': 'Venue not found'}, status=404)
        else:
            return Response({'error': 'Venue ID is required'}, status=400)

class ReviewViewSet(viewsets.ModelViewSet):
    serializer_class = ReviewSerializer
    permission_classes = [IsAuthenticated]
    
    # Add queryset to fix the basename issue
    queryset = Review.objects.all()

    def get_queryset(self):
        return Review.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer

    # ---> THE FIX IS HERE <---
    def get_permissions(self):
        """
        Instantiates and returns the list of permissions that this view requires.
        Allows anyone to register (create action), but requires auth for everything else.
        """
        if self.action == 'create':
            permission_classes = [AllowAny]
        else:
            permission_classes = [IsAuthenticated]
        return [permission() for permission in permission_classes]

    @action(detail=False, methods=['get'])
    def profile(self, request):
        # Create profile if it doesn't exist
        profile, created = UserProfile.objects.get_or_create(user=request.user)
        serializer = self.get_serializer(request.user)
        return Response(serializer.data)

    @action(detail=False, methods=['put'])
    def update_profile(self, request):
        profile, created = UserProfile.objects.get_or_create(user=request.user)
        serializer = UserProfileSerializer(profile, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=400)

class DashboardViewSet(viewsets.ViewSet):
    permission_classes = [IsAuthenticated]

    @action(detail=False, methods=['get'])
    def owner_stats(self, request):
        # Create profile if it doesn't exist
        profile, created = UserProfile.objects.get_or_create(user=request.user)
        
        if profile.role != 'owner':
            return Response({'error': 'Not authorized'}, status=403)

        venues = Venue.objects.filter(owner=request.user)
        total_venues = venues.count()
        total_reviews = Review.objects.filter(venue__in=venues).count()
        avg_rating = venues.aggregate(avg=Avg('reviews__rating'))['avg'] or 0
        
        recent_checkins = CheckIn.objects.filter(
            venue__in=venues
        ).order_by('-created_at')[:10]
        
        return Response({
            'total_venues': total_venues,
            'total_reviews': total_reviews,
            'average_rating': round(avg_rating, 1),
            'recent_checkins': CheckInSerializer(recent_checkins, many=True).data
        })

    @action(detail=False, methods=['get'])
    def admin_stats(self, request):
        if not request.user.is_superuser:
            return Response({'error': 'Not authorized'}, status=403)

        total_venues = Venue.objects.count()
        pending_venues = Venue.objects.filter(status='pending').count()
        total_users = User.objects.count()
        total_reviews = Review.objects.count()
        
        return Response({
            'total_venues': total_venues,
            'pending_venues': pending_venues,
            'total_users': total_users,
            'total_reviews': total_reviews,
        })