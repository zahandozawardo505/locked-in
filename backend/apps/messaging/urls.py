from django.urls import path

from . import views

urlpatterns = [
    path('threads/', views.ThreadsView.as_view()),
    path('threads/<int:thread_id>/messages/', views.MessagesView.as_view()),
    path('attachments/<int:message_id>/', views.AttachmentView.as_view()),
]
