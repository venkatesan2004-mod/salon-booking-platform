from django.contrib import admin
from .models import ServiceCategory, Service

@admin.register(ServiceCategory)
class ServiceCategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug', 'is_active')
    prepopulated_fields = {'slug': ('name',)}
    search_fields = ('name', 'description')

@admin.register(Service)
class ServiceAdmin(admin.ModelAdmin):
    list_display = ('name', 'salon', 'category', 'price', 'duration_minutes', 'status')
    list_filter = ('status', 'is_popular', 'category', 'salon')
    search_fields = ('name', 'description')
    prepopulated_fields = {'slug': ('name',)}