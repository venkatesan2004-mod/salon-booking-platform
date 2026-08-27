import logging
from typing import Dict, List, Any
from django.db.models import Q
from apps.salons.models import Salon
from apps.services.models import Service
from apps.appointments.models import Appointment

logger = logging.getLogger(__name__)


class RAGEngine:
    """Retrieval-Augmented Generation engine for chatbot"""
    
    def get_context(self, query: str, user) -> Dict:
        """Get relevant context for the query"""
        context = {
            'salons': [],
            'services': [],
            'bookings': [],
            'faqs': []
        }
        
        query_lower = query.lower()
        
        # Detect intent and get relevant data
        if any(word in query_lower for word in ['salon', 'salons', 'shop', 'near', 'location']):
            context['salons'] = self._get_salons(query)
        
        if any(word in query_lower for word in ['service', 'hair', 'makeup', 'facial', 'nail', 'spa']):
            context['services'] = self._get_services(query)
        
        if any(word in query_lower for word in ['booking', 'appointment', 'my booking', 'my appointment']):
            context['bookings'] = self._get_bookings(user)
        
        return context
    
    def _get_salons(self, query: str) -> List[Dict]:
        """Get relevant salons based on query"""
        try:
            salons = Salon.objects.filter(status='ACTIVE')
            
            # Extract location if mentioned
            words = query.split()
            location_keywords = ['in', 'at', 'near']
            location = None
            for i, word in enumerate(words):
                if word.lower() in location_keywords and i + 1 < len(words):
                    location = words[i + 1].strip('.,!?')
                    break
            
            if location:
                salons = salons.filter(
                    Q(city__icontains=location) | 
                    Q(state__icontains=location)
                )
            else:
                # Get top rated salons
                salons = salons.order_by('-rating')[:5]
            
            return [
                {
                    'id': str(salon.id),
                    'name': salon.name,
                    'city': salon.city,
                    'state': salon.state,
                    'rating': float(salon.rating),
                    'phone': salon.phone,
                    'address': salon.address[:100]
                }
                for salon in salons[:5]
            ]
        except Exception as e:
            logger.error(f"Error getting salons: {str(e)}")
            return []
    
    def _get_services(self, query: str) -> List[Dict]:
        """Get relevant services based on query"""
        try:
            services = Service.objects.filter(status='ACTIVE')
            
            # Extract service type
            service_types = ['hair', 'makeup', 'facial', 'nail', 'spa', 'massage', 'bridal']
            service_type = None
            for st in service_types:
                if st in query.lower():
                    service_type = st
                    break
            
            if service_type:
                services = services.filter(
                    Q(name__icontains=service_type) |
                    Q(description__icontains=service_type)
                )
            else:
                services = services.order_by('-is_popular')[:5]
            
            return [
                {
                    'id': str(service.id),
                    'name': service.name,
                    'price': float(service.final_price),
                    'duration_minutes': service.duration_minutes,
                    'salon_name': service.salon.name,
                    'salon_id': str(service.salon.id)
                }
                for service in services[:5]
            ]
        except Exception as e:
            logger.error(f"Error getting services: {str(e)}")
            return []
    
    def _get_bookings(self, user) -> List[Dict]:
        """Get user's bookings"""
        try:
            appointments = Appointment.objects.filter(
                customer=user
            ).order_by('-appointment_date')[:5]
            
            return [
                {
                    'id': str(appt.id),
                    'salon_name': appt.salon.name,
                    'service_name': appt.service.name,
                    'date': appt.appointment_date.strftime('%Y-%m-%d'),
                    'time': appt.start_time.strftime('%H:%M'),
                    'price': float(appt.total_price),
                    'status': appt.get_status_display()
                }
                for appt in appointments
            ]
        except Exception as e:
            logger.error(f"Error getting bookings: {str(e)}")
            return []