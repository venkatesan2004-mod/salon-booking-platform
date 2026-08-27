from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from datetime import datetime, timedelta, time
from django.utils import timezone
from django.db.models import Q
from drf_spectacular.utils import extend_schema, OpenApiParameter
from apps.salons.models import Salon, SalonWorkingHour
from apps.services.models import Service
from apps.staff.models import Staff, StaffWorkingHour, StaffLeave
from apps.appointments.models import Appointment


class AvailabilitySlotsView(APIView):
    permission_classes = (permissions.AllowAny,)
    
    @extend_schema(
        summary="Get available time slots",
        description="Get available time slots for a salon, service, staff and date",
        tags=["Availability"],
        parameters=[
            OpenApiParameter(name='salon_id', description='Salon ID', required=True, type=str),
            OpenApiParameter(name='service_id', description='Service ID', required=True, type=str),
            OpenApiParameter(name='staff_id', description='Staff ID (optional)', required=False, type=str),
            OpenApiParameter(name='date', description='Date (YYYY-MM-DD)', required=True, type=str),
        ]
    )
    def get(self, request):
        salon_id = request.query_params.get('salon_id')
        service_id = request.query_params.get('service_id')
        staff_id = request.query_params.get('staff_id')
        date_str = request.query_params.get('date')
        
        if not all([salon_id, service_id, date_str]):
            return Response(
                {'error': 'salon_id, service_id and date are required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            salon = Salon.objects.get(id=salon_id, status='ACTIVE')
            service = Service.objects.get(id=service_id, status='ACTIVE')
            selected_date = datetime.strptime(date_str, '%Y-%m-%d').date()
        except (Salon.DoesNotExist, Service.DoesNotExist):
            return Response(
                {'error': 'Salon or service not found'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        # Get staff members (specific or all active staff for this salon)
        if staff_id:
            try:
                staff_members = [Staff.objects.get(id=staff_id, salon=salon, status='ACTIVE')]
            except Staff.DoesNotExist:
                return Response(
                    {'error': 'Staff member not found'},
                    status=status.HTTP_404_NOT_FOUND
                )
        else:
            staff_members = Staff.objects.filter(salon=salon, status='ACTIVE')
        
        # Get salon working hours for the selected day
        day_name = selected_date.strftime('%A').upper()
        salon_hours = SalonWorkingHour.objects.filter(
            salon=salon,
            day=day_name,
            is_open=True
        ).first()
        
        if not salon_hours:
            return Response({
                'available_slots': [],
                'message': 'Salon is closed on this day'
            })
        
        # Generate time slots
        slots = self.generate_time_slots(
            salon_hours, service, staff_members, selected_date
        )
        
        return Response({
            'date': date_str,
            'salon': {
                'id': salon.id,
                'name': salon.name
            },
            'service': {
                'id': service.id,
                'name': service.name,
                'duration_minutes': service.duration_minutes
            },
            'available_slots': slots
        })
    
    def generate_time_slots(self, salon_hours, service, staff_members, selected_date):
        available_slots = []
        
        # Generate slots from opening to closing time
        start_time = datetime.combine(selected_date, salon_hours.start_time)
        end_time = datetime.combine(selected_date, salon_hours.end_time)
        slot_duration = timedelta(minutes=service.duration_minutes)
        current_time = start_time
        
        # For each staff member
        for staff in staff_members:
            # Check staff working hours
            staff_hours = StaffWorkingHour.objects.filter(
                staff=staff,
                day=salon_hours.day,
                is_open=True
            ).first()
            
            if not staff_hours:
                continue
            
            staff_start = datetime.combine(selected_date, staff_hours.start_time)
            staff_end = datetime.combine(selected_date, staff_hours.end_time)
            
            # Check staff leaves
            is_on_leave = StaffLeave.objects.filter(
                staff=staff,
                leave_date=selected_date,
                is_approved=True
            ).exists()
            
            if is_on_leave:
                continue
            
            # Check existing appointments
            existing_appointments = Appointment.objects.filter(
                staff=staff,
                appointment_date=selected_date,
                status__in=['PENDING', 'CONFIRMED']
            )
            
            # Generate slots for this staff
            slot_start = max(current_time, staff_start)
            while slot_start + slot_duration <= min(end_time, staff_end):
                slot_end = slot_start + slot_duration
                
                # Check for overlapping appointments
                is_available = True
                for appt in existing_appointments:
                    appt_start = datetime.combine(selected_date, appt.start_time)
                    appt_end = datetime.combine(selected_date, appt.end_time)
                    
                    if slot_start < appt_end and slot_end > appt_start:
                        is_available = False
                        break
                
                if is_available:
                    # Check if slot is in the past
                    if slot_start > timezone.now():
                        available_slots.append({
                            'staff_id': str(staff.id),
                            'staff_name': staff.display_name,
                            'start_time': slot_start.time().strftime('%H:%M'),
                            'end_time': slot_end.time().strftime('%H:%M'),
                            'duration_minutes': service.duration_minutes,
                            'price': float(service.final_price)
                        })
                
                slot_start += timedelta(minutes=30)  # 30-minute increments
        
        # Sort slots by time
        available_slots.sort(key=lambda x: x['start_time'])
        
        return available_slots