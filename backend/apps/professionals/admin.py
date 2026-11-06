from django.contrib import admin

from .models import PortalDocument, ProfessionalProfile


@admin.register(ProfessionalProfile)
class ProfessionalProfileAdmin(admin.ModelAdmin):
    list_display = ['user', 'professional_type', 'verified', 'created_at']
    list_filter = ['professional_type', 'verified']
    list_editable = ['verified']
    search_fields = ['user__email', 'user__full_name']


admin.site.register(PortalDocument)
