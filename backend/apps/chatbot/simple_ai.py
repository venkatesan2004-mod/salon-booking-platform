import re
import json
from typing import Dict, List, Any, Optional
from .services import ChatbotService


class SimpleAIClient:
    """Simple rule-based AI for offline use"""
    
    def __init__(self):
        self.service = ChatbotService()
        self.intent_patterns = {
            'search_salons': [
                r'(find|search|show|list).*(salon|shop|studio)',
                r'salon.*(near|in|at)',
                r'where can i (get|find)',
                r'show me salons'
            ],
            'search_services': [
                r'(hair|makeup|facial|nail|spa|massage|bridal)',
                r'what (service|treatment).*available',
                r'do you offer',
                r'show me services'
            ],
            'check_availability': [
                r'(available|free|open).*(slot|time|appointment)',
                r'can i (book|schedule).*tomorrow|today',
                r'when.*available',
                r'check availability'
            ],
            'create_booking': [
                r'book (an? )?(appointment|slot)',
                r'schedule.*appointment',
                r'I want to book',
                r'create booking'
            ],
            'cancel_booking': [
                r'cancel (my )?(booking|appointment)',
                r'remove.*booking',
                r'delete booking'
            ],
            'get_bookings': [
                r'my (booking|appointment)s',
                r'view (booking|appointment)',
                r'show my',
                r'upcoming appointments'
            ],
            'faq': [
                r'(help|faq|how|what|why|when).*',
                r'how (does|do|can)'
            ]
        }
    
    def get_response(self, message: str, user, history: List = None, context: Dict = None) -> Dict:
        """Get response based on intent detection"""
        message_lower = message.lower()
        
        # Detect intent
        intent = self._detect_intent(message_lower)
        
        # Execute intent
        if intent == 'search_salons':
            return self._handle_search_salons(message)
        elif intent == 'search_services':
            return self._handle_search_services(message)
        elif intent == 'check_availability':
            return self._handle_check_availability(message)
        elif intent == 'create_booking':
            return self._handle_create_booking(message, user)
        elif intent == 'cancel_booking':
            return self._handle_cancel_booking(message, user)
        elif intent == 'get_bookings':
            return self._handle_get_bookings(user)
        elif intent == 'faq':
            return self._handle_faq()
        else:
            return self._handle_general()
    
    def _detect_intent(self, text: str) -> str:
        """Detect intent from text"""
        scores = {}
        for intent, patterns in self.intent_patterns.items():
            score = 0
            for pattern in patterns:
                if re.search(pattern, text, re.IGNORECASE):
                    score += 1
            scores[intent] = score
        
        # Return intent with highest score
        if scores:
            max_score = max(scores.values())
            if max_score > 0:
                return max(scores, key=scores.get)
        return 'general'
    
    def _handle_search_salons(self, message: str) -> Dict:
        """Handle salon search"""
        # Extract location
        location = None
        words = message.split()
        for i, word in enumerate(words):
            if word.lower() in ['in', 'at', 'near'] and i + 1 < len(words):
                location = words[i + 1].strip('.,!?')
                break
        
        salons = self.service.search_salons(location=location)
        return {
            'content': self._format_salon_response(salons),
            'metadata': {'intent': 'search_salons'}
        }
    
    def _handle_search_services(self, message: str) -> Dict:
        """Handle service search"""
        # Extract service type
        service_types = ['hair', 'makeup', 'facial', 'nail', 'spa', 'massage', 'bridal']
        query = None
        for st in service_types:
            if st in message.lower():
                query = st
                break
        
        services = self.service.search_services(query=query or message)
        return {
            'content': self._format_service_response(services),
            'metadata': {'intent': 'search_services'}
        }
    
    def _handle_check_availability(self, message: str) -> Dict:
        """Handle availability check"""
        # Try to extract salon and service from message
        return {
            'content': """To check availability, please go to the salon page and select a date.
I need the following information to help you:
1. Which salon?
2. Which service?
3. What date?

Would you like me to help you find a salon or service?""",
            'metadata': {'intent': 'check_availability'}
        }
    
    def _handle_create_booking(self, message: str, user) -> Dict:
        """Handle booking creation"""
        return {
            'content': """I'd love to help you book an appointment! ✨

To get started, please:
1. Browse salons on our platform
2. Select a service you'd like
3. Choose a date and time
4. Pick a stylist (optional)

Would you like me to show you available salons or services first? Just tell me what you're looking for!""",
            'metadata': {'intent': 'create_booking'}
        }
    
    def _handle_cancel_booking(self, message: str, user) -> Dict:
        """Handle booking cancellation"""
        bookings = self.service.get_customer_bookings(user)
        if not bookings:
            return {
                'content': "You don't have any active bookings to cancel.",
                'metadata': {'intent': 'cancel_booking'}
            }
        
        return {
            'content': f"""You have {len(bookings)} bookings. Please tell me which one you'd like to cancel:

{self._format_booking_response(bookings)}

Reply with the booking ID or the service name to cancel it.""",
            'metadata': {'intent': 'cancel_booking'}
        }
    
    def _handle_get_bookings(self, user) -> Dict:
        """Handle getting bookings"""
        bookings = self.service.get_customer_bookings(user)
        return {
            'content': self._format_booking_response(bookings),
            'metadata': {'intent': 'get_bookings'}
        }
    
    def _handle_faq(self) -> Dict:
        """Handle FAQ"""
        faqs = self.service.get_faqs()
        return {
            'content': self._format_faq_response(faqs),
            'metadata': {'intent': 'faq'}
        }
    
    def _handle_general(self) -> Dict:
        """Handle general queries"""
        return {
            'content': """Hello! 👋 I'm your Beauty Assistant.

I can help you with:
🔍 **Find Salons** - Search for salons near you
💆 **Browse Services** - Explore beauty services
📅 **Book Appointments** - Schedule your visit
📋 **View Bookings** - See your appointments
❓ **FAQ** - Get answers to common questions

What would you like to do today? Just type your question or choose from the suggestions below!""",
            'metadata': {'intent': 'general'}
        }
    
    def _format_salon_response(self, salons: List) -> str:
        if not salons:
            return "I couldn't find any salons matching your criteria. Try searching with a different location or category."
        
        response = "Here are some salons I found:\n\n"
        for i, salon in enumerate(salons[:5], 1):
            response += f"{i}. **{salon['name']}**\n"
            response += f"   📍 {salon['city']}, {salon['state']}\n"
            if salon.get('rating', 0) > 0:
                response += f"   ⭐ {salon['rating']}/5 ({salon.get('total_reviews', 0)} reviews)\n"
            response += f"   📞 {salon.get('phone', 'N/A')}\n\n"
        
        if len(salons) > 5:
            response += f"... and {len(salons) - 5} more results."
        
        response += "\nWould you like to book an appointment at any of these salons?"
        return response
    
    def _format_service_response(self, services: List) -> str:
        if not services:
            return "I couldn't find any services matching your criteria. Try searching for a different service."
        
        response = "Here are some services I found:\n\n"
        for service in services[:5]:
            response += f"💆 **{service['name']}**\n"
            response += f"   💰 ₹{service.get('price', 0):.2f}\n"
            response += f"   ⏱️ {service.get('duration_minutes', 0)} minutes\n"
            response += f"   🏢 {service.get('salon_name', 'Unknown')}\n\n"
        
        if len(services) > 5:
            response += f"... and {len(services) - 5} more results."
        
        response += "\nWould you like to book any of these services?"
        return response
    
    def _format_booking_response(self, bookings: List) -> str:
        if not bookings:
            return "You don't have any bookings yet. Would you like to book an appointment?"
        
        response = "Here are your bookings:\n\n"
        for booking in bookings[:5]:
            status_emoji = {
                'Pending': '⏳',
                'Confirmed': '✅',
                'Completed': '✔️',
                'Cancelled': '❌',
                'No Show': '⚠️'
            }.get(booking.get('status', ''), '📋')
            
            response += f"{status_emoji} **{booking['service_name']}**\n"
            response += f"   🏢 {booking['salon_name']}\n"
            response += f"   📅 {booking['date']} at {booking['time']}\n"
            response += f"   💰 ₹{booking.get('price', 0):.2f}\n"
            response += f"   📊 Status: {booking.get('status', 'Unknown')}\n\n"
        
        if len(bookings) > 5:
            response += f"... and {len(bookings) - 5} more bookings."
        
        return response
    
    def _format_faq_response(self, faqs: List) -> str:
        if not faqs:
            return "I don't have any FAQs available right now."
        
        response = "Frequently Asked Questions:\n\n"
        for i, faq in enumerate(faqs[:3], 1):
            response += f"{i}. **{faq['question']}**\n"
            response += f"   {faq['answer']}\n\n"
        
        response += "Is there anything specific you'd like to know?"
        return response