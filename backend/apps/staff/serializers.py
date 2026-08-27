from rest_framework import serializers
from .models import Staff, StaffWorkingHour, StaffLeave
from apps.services.models import Service
from apps.services.serializers import ServiceSerializer  # Add this import


class StaffWorkingHourSerializer(serializers.ModelSerializer):
    day_display = serializers.CharField(source='get_day_display', read_only=True)
    
    class Meta:
        model = StaffWorkingHour
        fields = ('id', 'day', 'day_display', 'is_open', 'start_time', 'end_time')


class StaffLeaveSerializer(serializers.ModelSerializer):
    leave_type_display = serializers.CharField(source='get_leave_type_display', read_only=True)
    
    class Meta:
        model = StaffLeave
        fields = (
            'id', 'leave_type', 'leave_type_display', 'leave_date',
            'start_time', 'end_time', 'reason', 'is_approved'
        )


class StaffSerializer(serializers.ModelSerializer):
    services = serializers.SlugRelatedField(
        many=True,
        slug_field='id',
        queryset=Service.objects.all()
    )
    user_name = serializers.CharField(source='user.full_name', read_only=True)
    user_email = serializers.EmailField(source='user.email', read_only=True)
    
    class Meta:
        model = Staff
        fields = (
            'id', 'salon', 'user', 'user_name', 'user_email',
            'display_name', 'bio', 'specialization', 'experience_years',
            'profile_image', 'services', 'status', 'is_primary',
            'rating', 'total_reviews', 'created_at', 'updated_at'
        )


class StaffDetailSerializer(serializers.ModelSerializer):
    services = ServiceSerializer(many=True, read_only=True)  # Now ServiceSerializer is imported
    working_hours = StaffWorkingHourSerializer(many=True, read_only=True)
    user_name = serializers.CharField(source='user.full_name', read_only=True)
    
    class Meta:
        model = Staff
        fields = (
            'id', 'salon', 'user', 'user_name', 'display_name',
            'bio', 'specialization', 'experience_years', 'profile_image',
            'services', 'working_hours', 'status', 'is_primary',
            'rating', 'total_reviews', 'created_at', 'updated_at'
        )