from django.urls import path

from . import views

urlpatterns = [
    path('', views.ProgressDocumentView.as_view()),
    path('weights/', views.WeightListView.as_view()),
    path('weights/<str:client_id>/', views.WeightDetailView.as_view()),
    path('goals/<str:client_id>/', views.GoalProgressView.as_view()),
]
