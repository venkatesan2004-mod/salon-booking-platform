from django.urls import path
from .views import (
    ChatbotMessageView, ConversationListView, 
    ConversationDetailView, ConversationDeleteView,
    ChatbotSuggestionsView
)

app_name = 'chatbot'

urlpatterns = [
    path('message/', ChatbotMessageView.as_view(), name='message'),
    path('conversations/', ConversationListView.as_view(), name='conversations'),
    path('conversations/<uuid:pk>/', ConversationDetailView.as_view(), name='conversation-detail'),
    path('conversations/<uuid:pk>/delete/', ConversationDeleteView.as_view(), name='conversation-delete'),
    path('suggestions/', ChatbotSuggestionsView.as_view(), name='suggestions'),
]