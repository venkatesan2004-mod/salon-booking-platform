from rest_framework import serializers
from .models import Service, ServiceCategory
from apps.staff.models import Staff  # Add this import


class ServiceCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = ServiceCategory
        fields = ('id', 'name', 'slug', 'description', 'icon', 'image', 'is_active')


class ServiceSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)
    salon_name = serializers.CharField(source='salon.name', read_only=True)
    final_price = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    
    class Meta:
        model = Service
        fields = (
            'id', 'salon', 'salon_name', 'category', 'category_name',
            'name', 'slug', 'description', 'price', 'duration_minutes',
            'discount_price', 'is_discounted', 'final_price',
            'image', 'status', 'is_popular', 'created_at', 'updated_at'
        )


class ServiceCreateUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Service
        fields = (
            'salon', 'category', 'name', 'description', 'price',
            'duration_minutes', 'discount_price', 'is_discounted',
            'image', 'is_popular'
        )