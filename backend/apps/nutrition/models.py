"""Food diary: one NutritionDay per user per date, holding the meals eaten that day."""
from django.conf import settings
from django.db import models


class NutritionTargets(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='nutrition_targets')
    calories = models.FloatField()
    protein = models.FloatField()
    carbs = models.FloatField()
    fat = models.FloatField()

    class Meta:
        verbose_name_plural = 'nutrition targets'


class NutritionDay(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='nutrition_days')
    date = models.DateField()
    # Sample days are fictional starter data shown to demo accounts.
    is_sample = models.BooleanField(default=False)

    class Meta:
        ordering = ['-date']
        constraints = [models.UniqueConstraint(fields=['user', 'date'], name='one_nutrition_day_per_date')]

    def __str__(self):
        return f'{self.user_id} {self.date}'


class Meal(models.Model):
    day = models.ForeignKey(NutritionDay, on_delete=models.CASCADE, related_name='meals')
    client_id = models.PositiveIntegerField()
    name = models.CharField(max_length=100)
    calories = models.FloatField()
    protein = models.FloatField()
    carbs = models.FloatField()
    fat = models.FloatField()
    position = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['position', 'id']
        constraints = [models.UniqueConstraint(fields=['day', 'client_id'], name='unique_meal_client_id_per_day')]

    def __str__(self):
        return f'{self.name} ({self.calories:g} kcal)'
