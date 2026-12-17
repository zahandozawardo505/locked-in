from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    # /admin is a page of the React app, so Django's own admin lives here.
    path('django-admin/', admin.site.urls),
    path('api/auth/', include('apps.accounts.urls')),
    path('api/progress/', include('apps.progress.urls')),
    path('api/nutrition/', include('apps.nutrition.urls')),
    path('api/workouts/', include('apps.workouts.urls')),
    path('api/professionals/', include('apps.professionals.urls')),
    path('api/community/', include('apps.community.urls')),
    path('api/site/', include('apps.administration.urls')),
    path('api/coaching/', include('apps.coaching.urls')),
    path('api/messages/', include('apps.messaging.urls')),
]
