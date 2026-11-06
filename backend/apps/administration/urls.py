from django.urls import path

from . import views

urlpatterns = [
    path('settings/', views.PublicSettingsView.as_view()),
    path('admin-store/', views.AdminStoreView.as_view()),
    path('users/', views.UserListView.as_view()),
]
