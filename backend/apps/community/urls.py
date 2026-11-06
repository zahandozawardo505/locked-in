from django.urls import path

from . import views

urlpatterns = [
    path('posts/', views.PostListView.as_view()),
    path('activity/', views.ActivityView.as_view()),
    path('posts/<str:post_key>/like/', views.LikeView.as_view()),
    path('posts/<str:post_key>/comments/', views.CommentListView.as_view()),
]
