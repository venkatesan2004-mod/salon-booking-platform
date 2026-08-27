from rest_framework import serializers
from django.db.models import Avg
from .models import Salon, SalonCategory, SalonAmenity, SalonImage, SalonWorkingHour
from apps.services.models import Service
from apps.staff.models import Staff


class SalonCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = SalonCategory
        fields = ('id', 'name', 'slug', 'description', 'icon', 'image', 'is_active')
        read_only_fields = ('id', 'slug')


class SalonAmenitySerializer(serializers.ModelSerializer):
    class Meta:
        model = SalonAmenity
        fields = ('id', 'name', 'icon')


class SalonImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = SalonImage
        fields = ('id', 'image', 'caption', 'is_primary', 'order')


class SalonWorkingHourSerializer(serializers.ModelSerializer):
    day_display = serializers.CharField(source='get_day_display', read_only=True)
    
    class Meta:
        model = SalonWorkingHour
        fields = ('id', 'day', 'day_display', 'is_open', 'start_time', 'end_time', 'break_start', 'break_end')


class SalonListSerializer(serializers.ModelSerializer):
    categories = SalonCategorySerializer(many=True, read_only=True)
    average_rating = serializers.FloatField(read_only=True)
    cover_image = serializers.SerializerMethodField()
    logo_url = serializers.SerializerMethodField()
    
    class Meta:
        model = Salon
        fields = (
            'id', 'name', 'slug', 'description', 'city', 'state',
            'rating', 'total_reviews', 'average_rating', 'status',
            'is_featured', 'logo', 'logo_url', 'cover_image',
            'categories', 'latitude', 'longitude', 'created_at'
        )
    
    def get_cover_image(self, obj):
        if obj.cover_image:
            return obj.cover_image.url
        return None
    
    def get_logo_url(self, obj):
        if obj.logo:
            return obj.logo.url
        return None


class SalonDetailSerializer(serializers.ModelSerializer):
    owner = serializers.SerializerMethodField()
    categories = SalonCategorySerializer(many=True, read_only=True)
    amenities = SalonAmenitySerializer(many=True, read_only=True)
    images = SalonImageSerializer(many=True, read_only=True)
    working_hours = SalonWorkingHourSerializer(many=True, read_only=True)
    average_rating = serializers.FloatField(read_only=True)
    cover_image = serializers.SerializerMethodField()
    logo_url = serializers.SerializerMethodField()
    
    # Service and staff stats
    total_services = serializers.SerializerMethodField()
    total_staff = serializers.SerializerMethodField()
    
    class Meta:
        model = Salon
        fields = (
            'id', 'name', 'slug', 'description', 'phone', 'email',
            'address', 'city', 'state', 'postal_code', 'latitude', 'longitude',
            'rating', 'total_reviews', 'average_rating', 'status',
            'is_featured', 'logo', 'logo_url', 'cover_image',
            'owner', 'categories', 'amenities', 'images', 'working_hours',
            'booking_fee', 'cancellation_policy',
            'total_services', 'total_staff', 'created_at', 'updated_at'
        )
    
    def get_owner(self, obj):
        return {
            'id': obj.owner.id,
            'name': obj.owner.full_name,
            'email': obj.owner.email
        }
    
    def get_cover_image(self, obj):
        if obj.cover_image:
            return obj.cover_image.url
        return None
    
    def get_logo_url(self, obj):
        if obj.logo:
            return obj.logo.url
        return None
    
    def get_total_services(self, obj):
        return obj.services.filter(status='ACTIVE').count()
    
    def get_total_staff(self, obj):
        return obj.staff_members.filter(status='ACTIVE').count()


class SalonCreateUpdateSerializer(serializers.ModelSerializer):
    categories = serializers.ListField(child=serializers.UUIDField(), required=False)
    amenities = serializers.ListField(child=serializers.UUIDField(), required=False)
    
    class Meta:
        model = Salon
        fields = (
            'name', 'description', 'phone', 'email', 'address',
            'city', 'state', 'postal_code', 'latitude', 'longitude',
            'categories', 'amenities', 'logo', 'cover_image',
            'booking_fee', 'cancellation_policy'
        )
    
    def create(self, validated_data):
        categories = validated_data.pop('categories', [])
        amenities = validated_data.pop('amenities', [])
        validated_data['owner'] = self.context['request'].user
        salon = Salon.objects.create(**validated_data)
        if categories:
            salon.categories.set(categories)
        if amenities:
            salon.amenities.set(amenities)
        return salon
    
    def update(self, instance, validated_data):
        categories = validated_data.pop('categories', None)
        amenities = validated_data.pop('amenities', None)
        
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        
        if categories is not None:
            instance.categories.set(categories)
        if amenities is not None:
            instance.amenities.set(amenities)
        
        return instance