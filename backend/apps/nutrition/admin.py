from django.contrib import admin

from .models import Meal, NutritionDay, NutritionTargets


class MealInline(admin.TabularInline):
    model = Meal
    extra = 0


@admin.register(NutritionDay)
class NutritionDayAdmin(admin.ModelAdmin):
    list_display = ['user', 'date', 'is_sample']
    list_filter = ['is_sample', 'date']
    search_fields = ['user__email']
    inlines = [MealInline]


admin.site.register(NutritionTargets)
