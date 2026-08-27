from django.contrib import admin
from .models import ChatConversation, ChatMessage

@admin.register(ChatConversation)
class ChatConversationAdmin(admin.ModelAdmin):
    list_display = ('user', 'title', 'is_active', 'created_at')
    list_filter = ('is_active',)
    search_fields = ('user__email', 'title')

@admin.register(ChatMessage)
class ChatMessageAdmin(admin.ModelAdmin):
    list_display = ('conversation', 'role', 'content', 'created_at')
    list_filter = ('role',)
    search_fields = ('content',)