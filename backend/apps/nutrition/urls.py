from django.urls import path

from . import views

urlpatterns = [
    path('', views.NutritionDocumentView.as_view()),
    path('meals/', views.MealListView.as_view()),
]
