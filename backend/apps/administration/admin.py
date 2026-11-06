from django.contrib import admin

from .models import AdminDocument, SiteSettings

admin.site.register(SiteSettings)
admin.site.register(AdminDocument)
