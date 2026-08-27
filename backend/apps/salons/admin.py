from django.contrib import admin
from .models import SalonCategory, SalonAmenity, Salon, SalonImage, SalonWorkingHour

@admin.register(SalonCategory)
class SalonCategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug', 'is_active', 'created_at')
    prepopulated_fields = {'slug': ('name',)}
    search_fields = ('name', 'description')

@admin.register(SalonAmenity)
class SalonAmenityAdmin(admin.ModelAdmin):
    list_display = ('name', 'icon')
    search_fields = ('name',)

@admin.register(Salon)
class SalonAdmin(admin.ModelAdmin):
    list_display = ('name', 'owner', 'city', 'status', 'rating', 'is_featured')
    list_filter = ('status', 'is_featured', 'city', 'categories')
    search_fields = ('name', 'description', 'address', 'city')
    prepopulated_fields = {'slug': ('name',)}
    filter_horizontal = ('categories', 'amenities')

@admin.register(SalonImage)
class SalonImageAdmin(admin.ModelAdmin):
    list_display = ('salon', 'is_primary', 'order')
    list_filter = ('is_primary',)

@admin.register(SalonWorkingHour)
class SalonWorkingHourAdmin(admin.ModelAdmin):
    list_display = ('salon', 'day', 'is_open', 'start_time', 'end_time')
    list_filter = ('is_open', 'day')