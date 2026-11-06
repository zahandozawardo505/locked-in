from django.urls import path

from . import views

urlpatterns = [
    path('', views.DirectoryView.as_view()),
    path('register/', views.RegisterProfessionalView.as_view()),
    path('portal/', views.PortalView.as_view()),
]
