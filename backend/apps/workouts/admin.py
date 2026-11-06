from django.contrib import admin

from .models import ActiveWorkout, WorkoutSession, WorkoutSet


class WorkoutSetInline(admin.TabularInline):
    model = WorkoutSet
    extra = 0


@admin.register(WorkoutSession)
class WorkoutSessionAdmin(admin.ModelAdmin):
    list_display = ['user', 'routine_id', 'started_at', 'duration_min']
    list_filter = ['routine_id']
    search_fields = ['user__email']
    inlines = [WorkoutSetInline]


admin.site.register(ActiveWorkout)
