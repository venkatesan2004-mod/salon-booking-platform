# import os
# import json
# import logging
# import requests
# from typing import Dict, Any, List, Optional
# from django.conf import settings
# from .prompts import SYSTEM_PROMPT
# from .services import ChatbotService
# from .rag_engine import RAGEngine
# from .simple_ai import SimpleAIClient

# logger = logging.getLogger(__name__)


# class AIClient:
#     """AI client with support for local LLM via Ollama"""
    
#     def __init__(self):
#         self.provider = os.getenv('AI_PROVIDER', 'ollama')
#         self.model = os.getenv('AI_MODEL', 'mistral')
#         self.ollama_url = os.getenv('OLLAMA_URL', 'http://localhost:11434')
        
#         # Initialize RAG engine
#         self.rag_engine = RAGEngine()
        
#         # Check if Ollama is available
#         self.is_available = self._check_ollama()
    
#     def _check_ollama(self) -> bool:
#         """Check if Ollama is running and model is available"""
#         try:
#             response = requests.get(f"{self.ollama_url}/api/tags")
#             if response.status_code == 200:
#                 models = response.json().get('models', [])
#                 model_names = [m.get('name', '').split(':')[0] for m in models]
#                 if self.model.split(':')[0] in model_names:
#                     return True
#                 else:
#                     logger.warning(f"Model {self.model} not found. Available: {model_names}")
#                     return False
#             return False
#         except Exception as e:
#             logger.error(f"Ollama not available: {str(e)}")
#             return False
    
#     def get_response(self, message: str, user, history: List, context: Dict = None) -> Dict:
#         """Get AI response using local LLM with RAG"""
        
#         # Get relevant context from RAG
#         context_data = self.rag_engine.get_context(message, user)
        
#         # If Ollama is not available, use rule-based responses
#         if not self.is_available:
#             return self._get_rule_based_response(message, user, context_data)
        
#         try:
#             # Prepare messages for the AI
#             messages = self._prepare_messages(message, history, context_data)
            
#             # Get response from Ollama
#             return self._get_ollama_response(messages, user, context_data)
                
#         except Exception as e:
#             logger.error(f"AI error: {str(e)}")
#             return self._get_rule_based_response(message, user, context_data)
    
#     def _prepare_messages(self, message: str, history: List, context_data: Dict) -> List:
#         """Prepare messages for AI API with context"""
#         messages = [
#             {"role": "system", "content": self._build_system_prompt(context_data)}
#         ]
        
#         # Add conversation history (last 5 messages)
#         for msg in history[-5:]:
#             role = 'user' if msg.role == 'USER' else 'assistant'
#             messages.append({
#                 "role": role,
#                 "content": msg.content
#             })
        
#         # Add current message
#         messages.append({
#             "role": "user",
#             "content": message
#         })
        
#         return messages
    
#     def _build_system_prompt(self, context_data: Dict) -> str:
#         """Build system prompt with context"""
#         base_prompt = SYSTEM_PROMPT
        
#         # Add context information
#         context_parts = []
        
#         # Add salons context
#         if context_data.get('salons'):
#             context_parts.append("\n**Available Salons:**")
#             for salon in context_data['salons'][:5]:
#                 context_parts.append(
#                     f"- {salon['name']} in {salon['city']} (Rating: {salon['rating']}⭐)"
#                 )
        
#         # Add services context
#         if context_data.get('services'):
#             context_parts.append("\n**Available Services:**")
#             for service in context_data['services'][:5]:
#                 context_parts.append(
#                     f"- {service['name']} - ₹{service['price']:.2f} ({service['duration_minutes']} mins)"
#                 )
        
#         # Add customer bookings context
#         if context_data.get('bookings'):
#             context_parts.append("\n**Your Bookings:**")
#             for booking in context_data['bookings'][:3]:
#                 context_parts.append(
#                     f"- {booking['service_name']} at {booking['salon_name']} on {booking['date']} at {booking['time']} ({booking['status']})"
#                 )
        
#         if context_parts:
#             base_prompt += "\n\n**Current Context:**\n" + "\n".join(context_parts)
        
#         return base_prompt
    
#     def _get_ollama_response(self, messages: List, user, context_data: Dict) -> Dict:
#         """Get response from Ollama"""
#         try:
#             # Format messages for Ollama
#             prompt = ""
#             for msg in messages:
#                 role = msg['role']
#                 content = msg['content']
#                 if role == 'system':
#                     prompt += f"System: {content}\n\n"
#                 elif role == 'user':
#                     prompt += f"User: {content}\n"
#                 elif role == 'assistant':
#                     prompt += f"Assistant: {content}\n"
            
#             # Add instruction for structured response
#             prompt += "\nAssistant: "
            
#             # Call Ollama API
#             response = requests.post(
#                 f"{self.ollama_url}/api/generate",
#                 json={
#                     "model": self.model,
#                     "prompt": prompt,
#                     "stream": False,
#                     "temperature": 0.7,
#                     "max_tokens": 500,
#                     "top_p": 0.9
#                 },
#                 timeout=30
#             )
            
#             if response.status_code == 200:
#                 result = response.json()
#                 content = result.get('response', '').strip()
                
#                 # Check if content contains actionable items
#                 action = self._detect_action(content)
                
#                 return {
#                     'content': content,
#                     'action': action,
#                     'action_params': self._extract_action_params(content, action),
#                     'metadata': {
#                         'model': self.model,
#                         'provider': 'ollama',
#                         'context_used': bool(context_data)
#                     }
#                 }
#             else:
#                 logger.error(f"Ollama API error: {response.status_code}")
#                 return self._get_rule_based_response(messages[-1]['content'], user, context_data)
                
#         except requests.exceptions.Timeout:
#             logger.error("Ollama timeout")
#             return self._get_rule_based_response(messages[-1]['content'], user, context_data)
#         except Exception as e:
#             logger.error(f"Ollama error: {str(e)}")
#             return self._get_rule_based_response(messages[-1]['content'], user, context_data)
    
#     def _detect_action(self, content: str) -> Optional[str]:
#         """Detect if action is needed from content"""
#         content_lower = content.lower()
        
#         if 'search salon' in content_lower or 'find salon' in content_lower:
#             return 'search_salons'
#         elif 'book appointment' in content_lower or 'create booking' in content_lower:
#             return 'create_booking'
#         elif 'cancel booking' in content_lower:
#             return 'cancel_booking'
#         elif 'view booking' in content_lower or 'show booking' in content_lower:
#             return 'get_customer_bookings'
#         elif 'check availability' in content_lower:
#             return 'check_availability'
#         elif 'search service' in content_lower:
#             return 'search_services'
        
#         return None
    
#     def _extract_action_params(self, content: str, action: str) -> Dict:
#         """Extract parameters for action from content"""
#         params = {}
        
#         if action == 'search_salons':
#             # Try to extract location
#             words = content.split()
#             for i, word in enumerate(words):
#                 if word.lower() in ['in', 'at', 'near'] and i + 1 < len(words):
#                     params['location'] = words[i + 1].strip('.,!?')
#                     break
#             # Try to extract query
#             if 'query' not in params and len(words) > 3:
#                 params['query'] = ' '.join(words[2:5])
        
#         elif action == 'search_services':
#             # Try to extract service name
#             words = content.split()
#             for i, word in enumerate(words):
#                 if word.lower() in ['for', 'like'] and i + 1 < len(words):
#                     params['query'] = words[i + 1].strip('.,!?')
#                     break
        
#         return params
    
#     def _get_rule_based_response(self, message: str, user, context_data: Dict = None) -> Dict:
#         """Generate rule-based response when AI is unavailable"""
#         service = ChatbotService()
#         message_lower = message.lower()
        
#         # Check for intent
#         if any(word in message_lower for word in ['salon', 'near', 'find', 'search']) and \
#            any(word in message_lower for word in ['salon', 'salons']):
#             # Search for salons
#             location = None
#             for word in message_lower.split():
#                 if word in ['in', 'at', 'near']:
#                     idx = message_lower.split().index(word)
#                     if idx + 1 < len(message_lower.split()):
#                         location = message_lower.split()[idx + 1]
#                         break
            
#             result = service.search_salons(location=location)
#             return {
#                 'content': self._format_salon_response(result),
#                 'metadata': {'rule_based': True, 'intent': 'search_salons'}
#             }
        
#         elif any(word in message_lower for word in ['booking', 'appointment', 'my booking']):
#             # Get customer bookings
#             result = service.get_customer_bookings(user)
#             return {
#                 'content': self._format_booking_response(result),
#                 'metadata': {'rule_based': True, 'intent': 'bookings'}
#             }
        
#         elif any(word in message_lower for word in ['service', 'hair', 'makeup', 'facial']):
#             # Search services
#             result = service.search_services(query=message)
#             return {
#                 'content': self._format_service_response(result),
#                 'metadata': {'rule_based': True, 'intent': 'services'}
#             }
        
#         elif any(word in message_lower for word in ['help', 'faq', 'how', 'what']):
#             # Get FAQs
#             result = service.get_faqs()
#             return {
#                 'content': self._format_faq_response(result),
#                 'metadata': {'rule_based': True, 'intent': 'faq'}
#             }
        
#         else:
#             # Default response
#             return {
#                 'content': """I'm here to help you with salon bookings! Here's what I can do:

# 🔍 **Find Salons** - Search for salons near you
# 💆 **Browse Services** - Explore beauty services
# 📅 **Book Appointments** - Schedule your visit
# 📋 **View Bookings** - See your appointments
# ❓ **FAQ** - Get answers to common questions

# What would you like to do today?""",
#                 'metadata': {'rule_based': True, 'intent': 'help'}
#             }
    
#     def _format_salon_response(self, salons: List) -> str:
#         """Format salon search results"""
#         if not salons:
#             return "I couldn't find any salons matching your criteria."
        
#         response = "Here are some salons I found:\n\n"
#         for i, salon in enumerate(salons[:5], 1):
#             response += f"{i}. **{salon['name']}**\n"
#             response += f"   📍 {salon['city']}, {salon['state']}\n"
#             if salon.get('rating', 0) > 0:
#                 response += f"   ⭐ {salon['rating']}/5 ({salon.get('total_reviews', 0)} reviews)\n"
#             response += f"   📞 {salon.get('phone', 'N/A')}\n\n"
        
#         if len(salons) > 5:
#             response += f"... and {len(salons) - 5} more results."
        
#         return response
    
#     def _format_booking_response(self, bookings: List) -> str:
#         """Format bookings response"""
#         if not bookings:
#             return "You don't have any bookings yet. Would you like to book an appointment?"
        
#         response = "Here are your bookings:\n\n"
#         for booking in bookings[:5]:
#             status_emoji = {
#                 'Pending': '⏳',
#                 'Confirmed': '✅',
#                 'Completed': '✔️',
#                 'Cancelled': '❌',
#                 'No Show': '⚠️'
#             }.get(booking.get('status', ''), '📋')
            
#             response += f"{status_emoji} **{booking['service_name']}**\n"
#             response += f"   🏢 {booking['salon_name']}\n"
#             response += f"   📅 {booking['date']} at {booking['time']}\n"
#             response += f"   💰 ₹{booking.get('price', 0):.2f}\n"
#             response += f"   📊 Status: {booking.get('status', 'Unknown')}\n\n"
        
#         return response
    
#     def _format_service_response(self, services: List) -> str:
#         """Format service search results"""
#         if not services:
#             return "I couldn't find any services matching your criteria."
        
#         response = "Here are some services I found:\n\n"
#         for service in services[:5]:
#             response += f"💆 **{service['name']}**\n"
#             response += f"   💰 ₹{service.get('price', 0):.2f}\n"
#             response += f"   ⏱️ {service.get('duration_minutes', 0)} minutes\n"
#             response += f"   🏢 {service.get('salon_name', 'Unknown')}\n\n"
        
#         if len(services) > 5:
#             response += f"... and {len(services) - 5} more results."
        
#         return response
    
#     def _format_faq_response(self, faqs: List) -> str:
#         """Format FAQ response"""
#         if not faqs:
#             return "I don't have any FAQs available right now."
        
#         response = "Here are some frequently asked questions:\n\n"
#         for i, faq in enumerate(faqs[:5], 1):
#             response += f"{i}. **{faq['question']}**\n"
#             response += f"   {faq['answer']}\n\n"
        
#         return response


import os
import json
import logging
import requests
from typing import Dict, Any, List, Optional
from django.conf import settings
from .prompts import SYSTEM_PROMPT
from .services import ChatbotService
from .simple_ai import SimpleAIClient

logger = logging.getLogger(__name__)


class AIClient(SimpleAIClient):
    """AI client that extends SimpleAIClient with additional features"""
    
    def __init__(self):
        super().__init__()
        self.provider = os.getenv('AI_PROVIDER', 'simple')
        self.model = os.getenv('AI_MODEL', 'simple')
        self.ollama_url = os.getenv('OLLAMA_URL', 'http://localhost:11434')
        
        # Check if Ollama is available
        self.ollama_available = self._check_ollama()
    
    def _check_ollama(self) -> bool:
        """Check if Ollama is running"""
        try:
            response = requests.get(f"{self.ollama_url}/api/tags", timeout=2)
            return response.status_code == 200
        except:
            return False
    
    def get_response(self, message: str, user, history: List = None, context: Dict = None) -> Dict:
        """Get AI response - uses simple AI by default"""
        # If Ollama is available, use it for better responses
        if self.ollama_available and self.provider == 'ollama':
            try:
                return self._get_ollama_response(message, user, history, context)
            except Exception as e:
                logger.error(f"Ollama error: {str(e)}")
                # Fallback to simple AI
        
        # Use simple AI
        return super().get_response(message, user, history, context)
    
    def _get_ollama_response(self, message: str, user, history: List = None, context: Dict = None) -> Dict:
        """Get response from Ollama"""
        try:
            # Build prompt with context
            prompt = self._build_prompt(message, history, context)
            
            # Call Ollama API
            response = requests.post(
                f"{self.ollama_url}/api/generate",
                json={
                    "model": os.getenv('AI_MODEL', 'mistral'),
                    "prompt": prompt,
                    "stream": False,
                    "temperature": 0.7,
                    "max_tokens": 300
                },
                timeout=30
            )
            
            if response.status_code == 200:
                result = response.json()
                content = result.get('response', '').strip()
                
                if content:
                    return {
                        'content': content,
                        'metadata': {
                            'model': os.getenv('AI_MODEL', 'mistral'),
                            'provider': 'ollama'
                        }
                    }
            
            # Fallback to simple AI
            return super().get_response(message, user, history, context)
            
        except Exception as e:
            logger.error(f"Ollama error: {str(e)}")
            return super().get_response(message, user, history, context)
    
    def _build_prompt(self, message: str, history: List = None, context: Dict = None) -> str:
        """Build prompt for Ollama"""
        prompt = SYSTEM_PROMPT + "\n\n"
        
        # Add context
        if context:
            if context.get('salons'):
                prompt += "\nAvailable salons:\n"
                for salon in context['salons'][:3]:
                    prompt += f"- {salon['name']} in {salon['city']}\n"
            
            if context.get('services'):
                prompt += "\nAvailable services:\n"
                for service in context['services'][:3]:
                    prompt += f"- {service['name']} - ₹{service['price']}\n"
        
        prompt += "\nConversation:\n"
        
        # Add history
        if history:
            for msg in history[-5:]:
                role = 'User' if msg.role == 'USER' else 'Assistant'
                prompt += f"{role}: {msg.content}\n"
        
        prompt += f"User: {message}\nAssistant:"
        
        return prompt