import json
import logging
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db import transaction
from drf_spectacular.utils import extend_schema
from .models import ChatConversation, ChatMessage
from .serializers import (
    ChatConversationSerializer, ChatMessageSerializer,
    ChatRequestSerializer
)
from .services import ChatbotService
from .ai_client import AIClient

logger = logging.getLogger(__name__)


class ChatbotMessageView(APIView):
    permission_classes = (permissions.IsAuthenticated,)
    
    @extend_schema(
        summary="Send a message to chatbot",
        description="Send a message and get AI response with database context",
        tags=["Chatbot"]
    )
    def post(self, request):
        serializer = ChatRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        message = serializer.validated_data['message']
        conversation_id = serializer.validated_data.get('conversation_id')
        context = serializer.validated_data.get('context', {})
        
        user = request.user
        
        # Get or create conversation
        if conversation_id:
            try:
                conversation = ChatConversation.objects.get(
                    id=conversation_id, 
                    user=user,
                    is_active=True
                )
            except ChatConversation.DoesNotExist:
                return Response(
                    {'error': 'Conversation not found'},
                    status=status.HTTP_404_NOT_FOUND
                )
        else:
            # Create new conversation
            conversation = ChatConversation.objects.create(
                user=user,
                title=message[:50] + '...' if len(message) > 50 else message
            )
        
        # Save user message
        user_message = ChatMessage.objects.create(
            conversation=conversation,
            role=ChatMessage.Role.USER,
            content=message
        )
        
        # Get conversation history
        history = ChatMessage.objects.filter(
            conversation=conversation
        ).order_by('created_at')[:10]  # Last 10 messages
        
        # Get AI response
        try:
            ai_client = AIClient()
            response = ai_client.get_response(
                message=message,
                user=user,
                history=history,
                context=context
            )
            
            # Save AI response
            assistant_message = ChatMessage.objects.create(
                conversation=conversation,
                role=ChatMessage.Role.ASSISTANT,
                content=response['content'],
                metadata=response.get('metadata', {})
            )
            
            # Handle actions if any
            action_result = None
            if response.get('action'):
                action_result = self._execute_action(
                    response['action'],
                    user,
                    response.get('action_params', {})
                )
                if action_result:
                    # Add action result to response
                    assistant_message.metadata['action_result'] = action_result
                    assistant_message.save()
            
            return Response({
                'conversation_id': str(conversation.id),
                'message': {
                    'id': str(assistant_message.id),
                    'content': assistant_message.content,
                    'metadata': assistant_message.metadata,
                    'created_at': assistant_message.created_at
                },
                'action_result': action_result
            })
            
        except Exception as e:
            logger.error(f"Chatbot error: {str(e)}")
            return Response(
                {'error': f'Error processing message: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    def _execute_action(self, action: str, user, params: dict):
        """Execute chatbot actions"""
        service = ChatbotService()
        
        if action == 'search_salons':
            return service.search_salons(
                query=params.get('query', ''),
                location=params.get('location', ''),
                category=params.get('category', '')
            )
        elif action == 'get_salon_details':
            return service.get_salon_details(params.get('salon_id'))
        elif action == 'search_services':
            return service.search_services(
                query=params.get('query', ''),
                salon_id=params.get('salon_id'),
                category=params.get('category', '')
            )
        elif action == 'find_staff':
            return service.find_staff(
                salon_id=params.get('salon_id'),
                service_id=params.get('service_id')
            )
        elif action == 'check_availability':
            return service.check_availability(
                salon_id=params.get('salon_id'),
                service_id=params.get('service_id'),
                date=params.get('date'),
                staff_id=params.get('staff_id')
            )
        elif action == 'get_customer_bookings':
            return service.get_customer_bookings(user)
        elif action == 'get_booking':
            return service.get_booking(params.get('booking_id'), user)
        elif action == 'cancel_booking':
            return service.cancel_booking(
                booking_id=params.get('booking_id'),
                user=user,
                reason=params.get('reason', '')
            )
        elif action == 'create_booking':
            return service.create_booking(
                user=user,
                salon_id=params.get('salon_id'),
                service_id=params.get('service_id'),
                date=params.get('date'),
                time=params.get('time'),
                staff_id=params.get('staff_id'),
                notes=params.get('notes', '')
            )
        elif action == 'get_faqs':
            return service.get_faqs()
        else:
            return None


class ConversationListView(generics.ListAPIView):
    serializer_class = ChatConversationSerializer
    permission_classes = (permissions.IsAuthenticated,)
    
    def get_queryset(self):
        return ChatConversation.objects.filter(
            user=self.request.user,
            is_active=True
        ).order_by('-updated_at')


class ConversationDetailView(generics.RetrieveAPIView):
    serializer_class = ChatConversationSerializer
    permission_classes = (permissions.IsAuthenticated,)
    
    def get_queryset(self):
        return ChatConversation.objects.filter(
            user=self.request.user,
            is_active=True
        )


class ConversationDeleteView(generics.DestroyAPIView):
    permission_classes = (permissions.IsAuthenticated,)
    
    def get_queryset(self):
        return ChatConversation.objects.filter(user=self.request.user)
    
    def delete(self, request, *args, **kwargs):
        try:
            conversation = self.get_queryset().get(pk=kwargs.get('pk'))
            conversation.is_active = False
            conversation.save()
            return Response(
                {'message': 'Conversation deleted successfully'},
                status=status.HTTP_200_OK
            )
        except ChatConversation.DoesNotExist:
            return Response(
                {'error': 'Conversation not found'},
                status=status.HTTP_404_NOT_FOUND
            )


class ChatbotSuggestionsView(APIView):
    permission_classes = (permissions.IsAuthenticated,)
    
    @extend_schema(
        summary="Get suggested prompts",
        description="Get suggested prompts for the chatbot",
        tags=["Chatbot"]
    )
    def get(self, request):
        service = ChatbotService()
        return Response({
            'suggestions': service.get_suggested_prompts()
        })