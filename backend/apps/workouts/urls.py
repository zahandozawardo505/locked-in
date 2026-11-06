from django.urls import path

from . import views

urlpatterns = [
    path('history/', views.WorkoutHistoryView.as_view()),
    path('active/', views.ActiveWorkoutView.as_view()),
]
