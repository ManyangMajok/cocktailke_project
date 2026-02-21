from django.contrib import admin
from .models import Venue, HappyHour, MenuItem, Review, UserProfile, CheckIn

class HappyHourInline(admin.StackedInline):
    model = HappyHour
    can_delete = False
    verbose_name_plural = 'Happy Hour Settings'

class MenuItemInline(admin.TabularInline):
    model = MenuItem
    extra = 1

class ReviewInline(admin.TabularInline):
    model = Review
    extra = 0
    readonly_fields = ('created_at',)

@admin.register(Venue)
class VenueAdmin(admin.ModelAdmin):
    list_display = ('name', 'city', 'area', 'price_tier', 'status', 'created_at')
    list_filter = ('city', 'status', 'venue_type')
    search_fields = ('name', 'area')
    
    # Inline editing for related items
    inlines = [HappyHourInline, MenuItemInline, ReviewInline]
    
    actions = ['approve_venues', 'reject_venues']

    def approve_venues(self, request, queryset):
        queryset.update(status='verified')
    approve_venues.short_description = "Mark selected venues as Verified"

    def reject_venues(self, request, queryset):
        queryset.update(status='rejected')
    reject_venues.short_description = "Reject selected venues"

@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ('venue', 'user', 'rating', 'created_at')  # Changed 'user_name' to 'user'
    list_filter = ('rating', 'created_at')
    search_fields = ('venue__name', 'user__username', 'text')

@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'role', 'location', 'created_at')
    list_filter = ('role', 'created_at')
    search_fields = ('user__username', 'location')

@admin.register(MenuItem)
class MenuItemAdmin(admin.ModelAdmin):
    list_display = ('name', 'venue', 'price', 'category', 'is_available')
    list_filter = ('category', 'is_available', 'is_signature')
    search_fields = ('name', 'venue__name')

@admin.register(HappyHour)
class HappyHourAdmin(admin.ModelAdmin):
    list_display = ('venue', 'is_active', 'start_time', 'end_time')
    list_filter = ('is_active', 'deal_type')
    search_fields = ('venue__name',)

@admin.register(CheckIn)
class CheckInAdmin(admin.ModelAdmin):
    list_display = ('user', 'venue', 'created_at')
    list_filter = ('created_at',)
    search_fields = ('user__username', 'venue__name')
    readonly_fields = ('created_at',)

# Optional: Customize the admin site header
admin.site.site_header = "CocktailKe Administration"
admin.site.site_title = "CocktailKe Admin"
admin.site.index_title = "Welcome to CocktailKe Admin"