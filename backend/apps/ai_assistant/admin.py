from django.contrib import admin

from .models import AssistantAction, AssistantSettings, Conversation, Message


class MessageInline(admin.TabularInline):
    model = Message
    extra = 0
    readonly_fields = ['role', 'content', 'metadata', 'created_at']


@admin.register(Conversation)
class ConversationAdmin(admin.ModelAdmin):
    list_display = ['id', 'user', 'created_at', 'updated_at']
    search_fields = ['user__email']
    inlines = [MessageInline]


@admin.register(AssistantAction)
class AssistantActionAdmin(admin.ModelAdmin):
    list_display = ['user', 'tool', 'summary', 'status', 'created_at']
    list_filter = ['tool', 'status']
    search_fields = ['user__email']


admin.site.register(AssistantSettings)
