from django.urls import path

from . import views

urlpatterns = [
    path('chat/', views.ChatView.as_view()),
    path('settings/', views.SettingsView.as_view()),
    path('actions/<int:action_id>/confirm/', views.ActionConfirmView.as_view()),
    path('actions/<int:action_id>/reject/', views.ActionRejectView.as_view()),
    path('conversations/', views.ConversationListView.as_view()),
    path('conversations/<int:conversation_id>/messages/', views.ConversationMessagesView.as_view()),
    path('tools/', views.ToolsView.as_view()),
    path('context/', views.ContextView.as_view()),
]
