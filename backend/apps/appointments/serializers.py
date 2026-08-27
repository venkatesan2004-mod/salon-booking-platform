from rest_framework import serializers
from django.db import transaction
from django.utils import timezone
from datetime import datetime, timedelta
from .models import Appointment
from apps.salons.models import Salon
from apps.services.models import Service
from apps.staff.models import Staff


class AppointmentSerializer(serializers.ModelSerializer):
    customer_name = serializers.CharField(source='customer.full_name', read_only=True)
    customer_email = serializers.EmailField(source='customer.email', read_only=True)
    salon_name = serializers.CharField(source='salon.name', read_only=True)
    service_name = serializers.CharField(source='service.name', read_only=True)
    staff_name = serializers.CharField(source='staff.display_name', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    
    class Meta:
        model = Appointment
        fields = (
            'id', 'customer', 'customer_name', 'customer_email',
            'salon', 'salon_name', 'service', 'service_name',
            'staff', 'staff_name', 'appointment_date', 'start_time',
            'end_time', 'duration_minutes', 'price', 'service_fee',
            'total_price', 'status', 'status_display',
            'customer_notes', 'staff_notes',
            'created_at', 'updated_at'
        )


class AppointmentCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Appointment
        fields = (
            'salon', 'service', 'staff', 'appointment_date',
            'start_time', 'customer_notes'
        )
    
    def validate(self, data):
        salon = data.get('salon')
        service = data.get('service')
        staff = data.get('staff')
        appointment_date = data.get('appointment_date')
        start_time = data.get('start_time')
        
        # Validate salon and service belong together
        if service.salon != salon:
            raise serializers.ValidationError(
                "Service does not belong to this salon"
            )
        
        # Validate staff belongs to salon
        if staff and staff.salon != salon:
            raise serializers.ValidationError(
                "Staff does not belong to this salon"
            )
        
        # Calculate end time
        duration = service.duration_minutes
        start_datetime = datetime.combine(appointment_date, start_time)
        end_datetime = start_datetime + timedelta(minutes=duration)
        end_time = end_datetime.time()
        
        data['end_time'] = end_time
        data['duration_minutes'] = duration
        data['price'] = service.final_price
        data['total_price'] = service.final_price + salon.booking_fee
        data['service_fee'] = salon.booking_fee
        
        return data
    
    def create(self, validated_data):
        with transaction.atomic():
            # Check for overlapping appointments
            appointment_date = validated_data['appointment_date']
            start_time = validated_data['start_time']
            end_time = validated_data['end_time']
            staff = validated_data.get('staff')
            
            # Query for existing appointments that overlap
            overlapping = Appointment.objects.filter(
                staff=staff,
                appointment_date=appointment_date,
                status__in=['PENDING', 'CONFIRMED']
            ).filter(
                start_time__lt=end_time,
                end_time__gt=start_time
            )
            
            if overlapping.exists():
                raise serializers.ValidationError(
                    "The selected time slot is no longer available."
                )
            
            validated_data['customer'] = self.context['request'].user
            appointment = Appointment.objects.create(**validated_data)
            return appointment


class AppointmentUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Appointment
        fields = ('status', 'staff_notes')