from django.contrib import admin

from .models import Goal, Measurement, TrackerSettings, WeightEntry


@admin.register(WeightEntry)
class WeightEntryAdmin(admin.ModelAdmin):
    list_display = ['user', 'date', 'weight_kg', 'notes']
    list_filter = ['date']
    search_fields = ['user__email']


@admin.register(Goal)
class GoalAdmin(admin.ModelAdmin):
    list_display = ['user', 'title', 'current', 'target', 'unit', 'deadline']
    search_fields = ['user__email', 'title']


@admin.register(Measurement)
class MeasurementAdmin(admin.ModelAdmin):
    list_display = ['user', 'date', 'height', 'waist', 'chest', 'hips']
    search_fields = ['user__email']


admin.site.register(TrackerSettings)
