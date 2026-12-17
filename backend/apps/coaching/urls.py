from django.urls import path

from . import views

urlpatterns = [
    path('professionals/<int:professional_id>/', views.ProfessionalProfileView.as_view()),
    path('plans/', views.MyPlansView.as_view()),
    path('plans/<int:plan_id>/', views.MyPlanView.as_view()),
    path('subscribers/', views.SubscribersView.as_view()),
    path('subscriptions/', views.SubscriptionsView.as_view()),
    path('subscriptions/<int:subscription_id>/', views.SubscriptionView.as_view()),
]
