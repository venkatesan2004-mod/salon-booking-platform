from rest_framework import serializers
from .models import Review
from apps.appointments.models import Appointment


class ReviewSerializer(serializers.ModelSerializer):
    customer_name = serializers.CharField(source='customer.full_name', read_only=True)
    salon_name = serializers.CharField(source='salon.name', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    
    class Meta:
        model = Review
        fields = (
            'id', 'customer', 'customer_name', 'salon', 'salon_name',
            'appointment', 'rating', 'comment', 'staff_rating',
            'staff_comment', 'status', 'status_display', 'is_verified',
            'created_at', 'updated_at'
        )


class ReviewCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Review
        fields = ('appointment', 'rating', 'comment', 'staff_rating', 'staff_comment')
    
    def validate(self, data):
        appointment = data.get('appointment')
        
        # Check if appointment belongs to user
        if appointment.customer != self.context['request'].user:
            raise serializers.ValidationError(
                "You can only review your own appointments"
            )
        
        # Check if appointment is completed
        if appointment.status != Appointment.Status.COMPLETED:
            raise serializers.ValidationError(
                "Only completed appointments can be reviewed"
            )
        
        # Check if review already exists
        if Review.objects.filter(appointment=appointment).exists():
            raise serializers.ValidationError(
                "This appointment has already been reviewed"
            )
        
        return data
    
    def create(self, validated_data):
        validated_data['customer'] = self.context['request'].user
        validated_data['salon'] = validated_data['appointment'].salon
        return super().create(validated_data)