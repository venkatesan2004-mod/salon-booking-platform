import json
import logging
from typing import Dict, Any, Optional, List
from django.db.models import Q
from django.utils import timezone
from datetime import datetime, timedelta
from apps.salons.models import Salon
from apps.services.models import Service
from apps.staff.models import Staff
from apps.appointments.models import Appointment
from apps.accounts.models import User
from apps.reviews.models import Review

logger = logging.getLogger(__name__)


class ChatbotService:
    """
    Service class for chatbot operations with database access
    """
    
    @staticmethod
    def search_salons(query: str = "", location: str = "", category: str = "") -> List[Dict]:
        """Search for salons based on query, location, and category"""
        salons = Salon.objects.filter(status='ACTIVE')
        
        if query:
            salons = salons.filter(
                Q(name__icontains=query) | 
                Q(description__icontains=query) |
                Q(address__icontains=query)
            )
        
        if location:
            salons = salons.filter(
                Q(city__icontains=location) | 
                Q(state__icontains=location)
            )
        
        if category:
            salons = salons.filter(categories__name__icontains=category)
        
        return [
            {
                'id': str(salon.id),
                'name': salon.name,
                'city': salon.city,
                'state': salon.state,
                'rating': float(salon.rating),
                'total_reviews': salon.total_reviews,
                'description': salon.description[:200],
                'phone': salon.phone,
                'address': salon.address
            }
            for salon in salons[:10]
        ]
    
    @staticmethod
    def get_salon_details(salon_id: str) -> Optional[Dict]:
        """Get detailed information about a specific salon"""
        try:
            salon = Salon.objects.get(id=salon_id, status='ACTIVE')
            return {
                'id': str(salon.id),
                'name': salon.name,
                'description': salon.description,
                'address': salon.address,
                'city': salon.city,
                'state': salon.state,
                'phone': salon.phone,
                'email': salon.email,
                'rating': float(salon.rating),
                'total_reviews': salon.total_reviews,
                'categories': [cat.name for cat in salon.categories.all()],
                'amenities': [amenity.name for amenity in salon.amenities.all()],
                'working_hours': [
                    {
                        'day': wh.get_day_display(),
                        'is_open': wh.is_open,
                        'start_time': wh.start_time.strftime('%H:%M') if wh.start_time else None,
                        'end_time': wh.end_time.strftime('%H:%M') if wh.end_time else None
                    }
                    for wh in salon.working_hours.all()
                ],
                'booking_fee': float(salon.booking_fee)
            }
        except Salon.DoesNotExist:
            return None
    
    @staticmethod
    def search_services(query: str = "", salon_id: str = None, category: str = "") -> List[Dict]:
        """Search for services based on query, salon, and category"""
        services = Service.objects.filter(status='ACTIVE')
        
        if query:
            services = services.filter(
                Q(name__icontains=query) | 
                Q(description__icontains=query)
            )
        
        if salon_id:
            services = services.filter(salon_id=salon_id)
        
        if category:
            services = services.filter(category__name__icontains=category)
        
        return [
            {
                'id': str(service.id),
                'name': service.name,
                'description': service.description[:150],
                'price': float(service.final_price),
                'original_price': float(service.price),
                'duration_minutes': service.duration_minutes,
                'salon_name': service.salon.name,
                'salon_id': str(service.salon.id),
                'is_discounted': service.is_discounted
            }
            for service in services[:10]
        ]
    
    @staticmethod
    def get_service_details(service_id: str) -> Optional[Dict]:
        """Get detailed information about a specific service"""
        try:
            service = Service.objects.get(id=service_id, status='ACTIVE')
            return {
                'id': str(service.id),
                'name': service.name,
                'description': service.description,
                'price': float(service.final_price),
                'original_price': float(service.price),
                'duration_minutes': service.duration_minutes,
                'salon_name': service.salon.name,
                'salon_id': str(service.salon.id),
                'category': service.category.name if service.category else None,
                'is_discounted': service.is_discounted,
                'image': service.image.url if service.image else None
            }
        except Service.DoesNotExist:
            return None
    
    @staticmethod
    def find_staff(salon_id: str, service_id: str = None) -> List[Dict]:
        """Find staff members for a salon, optionally filtered by service"""
        staff_members = Staff.objects.filter(salon_id=salon_id, status='ACTIVE')
        
        if service_id:
            staff_members = staff_members.filter(services__id=service_id)
        
        return [
            {
                'id': str(staff.id),
                'name': staff.display_name,
                'specialization': staff.specialization,
                'experience_years': staff.experience_years,
                'rating': float(staff.rating),
                'is_primary': staff.is_primary,
                'services': [service.name for service in staff.services.all()]
            }
            for staff in staff_members[:10]
        ]
    
    @staticmethod
    def check_availability(salon_id: str, service_id: str, date: str, staff_id: str = None) -> List[Dict]:
        """Check available time slots for a given salon, service, and date"""
        from apps.availability.views import AvailabilitySlotsView
        
        try:
            # Use the availability engine
            view = AvailabilitySlotsView()
            request_data = {
                'salon_id': salon_id,
                'service_id': service_id,
                'date': date
            }
            if staff_id:
                request_data['staff_id'] = staff_id
            
            # This is a simplified version - in production, call the API
            # For now, return a sample response
            return [
                {
                    'time': '10:00 AM',
                    'available': True,
                    'staff_name': 'Available Staff'
                },
                {
                    'time': '11:00 AM',
                    'available': True,
                    'staff_name': 'Available Staff'
                },
                {
                    'time': '2:00 PM',
                    'available': True,
                    'staff_name': 'Available Staff'
                },
                {
                    'time': '3:00 PM',
                    'available': False,
                    'staff_name': None
                },
                {
                    'time': '4:00 PM',
                    'available': True,
                    'staff_name': 'Available Staff'
                }
            ]
        except Exception as e:
            logger.error(f"Error checking availability: {str(e)}")
            return []
    
    @staticmethod
    def get_customer_bookings(user: User) -> List[Dict]:
        """Get all bookings for a customer"""
        appointments = Appointment.objects.filter(customer=user).order_by('-appointment_date')
        
        return [
            {
                'id': str(appt.id),
                'salon_name': appt.salon.name,
                'salon_id': str(appt.salon.id),
                'service_name': appt.service.name,
                'staff_name': appt.staff.display_name if appt.staff else 'Not assigned',
                'date': appt.appointment_date.strftime('%Y-%m-%d'),
                'time': appt.start_time.strftime('%H:%M'),
                'duration': appt.duration_minutes,
                'price': float(appt.total_price),
                'status': appt.get_status_display(),
                'created_at': appt.created_at.strftime('%Y-%m-%d %H:%M')
            }
            for appt in appointments[:20]
        ]
    
    @staticmethod
    def get_booking(booking_id: str, user: User) -> Optional[Dict]:
        """Get details of a specific booking"""
        try:
            appt = Appointment.objects.get(id=booking_id, customer=user)
            return {
                'id': str(appt.id),
                'salon_name': appt.salon.name,
                'salon_id': str(appt.salon.id),
                'service_name': appt.service.name,
                'service_id': str(appt.service.id),
                'staff_name': appt.staff.display_name if appt.staff else 'Not assigned',
                'staff_id': str(appt.staff.id) if appt.staff else None,
                'date': appt.appointment_date.strftime('%Y-%m-%d'),
                'time': appt.start_time.strftime('%H:%M'),
                'duration': appt.duration_minutes,
                'price': float(appt.total_price),
                'status': appt.get_status_display(),
                'notes': appt.customer_notes,
                'created_at': appt.created_at.strftime('%Y-%m-%d %H:%M')
            }
        except Appointment.DoesNotExist:
            return None
    
    @staticmethod
    def cancel_booking(booking_id: str, user: User, reason: str = "") -> Dict:
        """Cancel a booking for a customer"""
        try:
            appt = Appointment.objects.get(id=booking_id, customer=user)
            
            if appt.status in ['COMPLETED', 'CANCELLED', 'NO_SHOW']:
                return {
                    'success': False,
                    'message': f"Cannot cancel {appt.get_status_display()} appointment"
                }
            
            appt.status = Appointment.Status.CANCELLED
            appt.cancelled_at = timezone.now()
            appt.cancelled_by = user
            appt.cancellation_reason = reason
            appt.save()
            
            return {
                'success': True,
                'message': 'Booking cancelled successfully',
                'booking_id': str(appt.id)
            }
        except Appointment.DoesNotExist:
            return {
                'success': False,
                'message': 'Booking not found'
            }
    
    @staticmethod
    def create_booking(user: User, salon_id: str, service_id: str, 
                       date: str, time: str, staff_id: str = None, 
                       notes: str = "") -> Dict:
        """Create a new booking"""
        try:
            from apps.appointments.serializers import AppointmentCreateSerializer
            from django.core.exceptions import ValidationError
            
            # Parse date and time
            appointment_date = datetime.strptime(date, '%Y-%m-%d').date()
            start_time = datetime.strptime(time, '%H:%M').time()
            
            # Prepare data
            data = {
                'salon': salon_id,
                'service': service_id,
                'appointment_date': appointment_date,
                'start_time': start_time,
                'customer_notes': notes
            }
            
            if staff_id:
                data['staff'] = staff_id
            
            # Create serializer with context
            serializer = AppointmentCreateSerializer(
                data=data,
                context={'request': type('Request', (), {'user': user})()}
            )
            
            if serializer.is_valid():
                appointment = serializer.save()
                return {
                    'success': True,
                    'message': 'Booking created successfully!',
                    'booking_id': str(appointment.id),
                    'booking_details': {
                        'salon': appointment.salon.name,
                        'service': appointment.service.name,
                        'staff': appointment.staff.display_name if appointment.staff else 'Not assigned',
                        'date': appointment.appointment_date.strftime('%Y-%m-%d'),
                        'time': appointment.start_time.strftime('%H:%M'),
                        'price': float(appointment.total_price),
                        'status': appointment.get_status_display()
                    }
                }
            else:
                return {
                    'success': False,
                    'message': 'Failed to create booking',
                    'errors': serializer.errors
                }
                
        except Exception as e:
            logger.error(f"Error creating booking: {str(e)}")
            return {
                'success': False,
                'message': f'Error creating booking: {str(e)}'
            }
    
    @staticmethod
    def get_faqs() -> List[Dict]:
        """Get frequently asked questions"""
        return [
            {
                'question': 'How do I book an appointment?',
                'answer': 'You can book an appointment by searching for a salon, selecting a service, choosing a staff member, picking a date and time, and confirming your booking.'
            },
            {
                'question': 'Can I cancel my booking?',
                'answer': 'Yes, you can cancel your booking from your bookings page or by asking me to cancel it for you.'
            },
            {
                'question': 'How do I find salons near me?',
                'answer': 'You can search for salons by city, state, or by using the search bar. I can also help you find salons near your location.'
            },
            {
                'question': 'What payment methods are accepted?',
                'answer': 'We accept various payment methods including credit/debit cards, UPI, and net banking. Payment is made at the salon.'
            },
            {
                'question': 'How do I leave a review?',
                'answer': 'After your appointment is completed, you can leave a review through your bookings page or directly on the salon\'s page.'
            },
            {
                'question': 'What happens if I arrive late?',
                'answer': 'If you arrive late, your appointment may be shortened or rescheduled. Please inform the salon as soon as possible.'
            }
        ]
    
    @staticmethod
    def get_suggested_prompts() -> List[str]:
        """Get suggested prompts for users"""
        return [
            "Find salons near me",
            "What hair services are available?",
            "Show available appointments",
            "How much is a haircut?",
            "I want bridal makeup",
            "Show my upcoming bookings",
            "Cancel my booking",
            "How do I book an appointment?"
        ]