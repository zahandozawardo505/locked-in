from django.urls import path

from . import views

urlpatterns = [
    path('posts/', views.PostListView.as_view()),
    path('activity/', views.ActivityView.as_view()),
    path('posts/<str:post_key>/like/', views.LikeView.as_view()),
    path('posts/<str:post_key>/comments/', views.CommentListView.as_view()),
    path('posts/<str:post_key>/', views.PostDetailView.as_view()),
    path('reports/', views.ReportListView.as_view()),
    path('reports/<int:report_id>/', views.ReportDetailView.as_view()),
    path('users/<int:user_id>/', views.MemberProfileView.as_view()),
]
