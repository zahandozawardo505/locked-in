"""Create the public test accounts listed on the login page, with sample data.

    python manage.py seed_demo           # create missing accounts, keep existing data
    python manage.py seed_demo --reset   # also wipe and refill their sample data

These passwords are public. Never run this against a production database.
"""
from datetime import date, datetime, time, timedelta, timezone

from django.core.management.base import BaseCommand
from django.db import transaction

from apps.accounts.models import User
from apps.nutrition.models import Meal, NutritionDay
from apps.professionals.models import ProfessionalProfile
from apps.progress.models import Goal, Measurement, TrackerSettings, WeightEntry
from apps.workouts.models import WorkoutSession, WorkoutSet

ACCOUNTS = [
    # key, name, email, password, role, bio, activity, weight offset, height, goals
    ('alex', 'Alex Smith', 'alex@example.com', 'Fitness123', 'member', 'Working on building a consistent training routine.',
     'Moderately active', 0, 175, [('Complete strength sessions', 'sessions', 12, 8), ('Walk regularly', 'km', 40, 24), ('Practice mobility', 'minutes', 120, 120)]),
    ('sara', 'Sara Ahmed', 'sara@example.com', 'Workout123', 'member', '', '', -14, 165,
     [('Build a workout routine', 'sessions', 16, 10), ('Improve walking consistency', 'km', 30, 22), ('Stretch after training', 'minutes', 90, 90)]),
    ('omar', 'Omar Hassan', 'omar@example.com', 'Healthy123', 'member', 'Enjoying walking and trying new workouts.',
     'Lightly active', 6, 181, [('Complete weekly walks', 'km', 50, 32), ('Try strength training', 'sessions', 8, 5), ('Stay active consistently', 'minutes', 300, 210)]),
    ('admin', 'Nina Rossi (Admin)', 'admin@lockedin.com', 'Admin123', 'admin', 'Platform Administrator & Safety Officer at Locked-In.',
     'Very active', -5, 170, [('Stay consistent with training', 'sessions', 12, 7), ('Build daily movement', 'km', 35, 20), ('Maintain mobility', 'minutes', 100, 100)]),
    ('professional', 'Marcus Reid (Professional)', 'pro@lockedin.com', 'Pro12345', 'professional',
     'Fictional demo professional offering coaching and nutrition services.', 'Very active', 3, 179,
     [('Complete training sessions', 'sessions', 20, 16), ('Practice movement drills', 'minutes', 180, 140), ('Add recovery walks', 'km', 25, 25)]),
]

MENUS = [
    [('Oats, yogurt & berries', 420, 26, 58, 10), ('Grilled chicken & rice', 650, 48, 78, 16),
     ('Salmon, potatoes & vegetables', 610, 42, 52, 26), ('Apple & almonds', 220, 5, 28, 11)],
    [('Eggs & wholegrain toast', 390, 24, 35, 17), ('Lentil soup & pita', 540, 25, 82, 12),
     ('Turkey pasta & salad', 680, 46, 85, 18), ('Greek yogurt & banana', 240, 18, 36, 3)],
]

WORKOUTS = [
    ('push-day', 9, 52, [('bench-press', [(60, 8), (60, 8), (62.5, 6)]), ('overhead-press', [(40, 8), (40, 7)])]),
    ('pull-day', 5, 48, [('deadlift', [(100, 5), (100, 5), (105, 3)]), ('barbell-row', [(60, 8), (60, 8)])]),
    ('leg-day', 2, 55, [('back-squat', [(80, 6), (80, 6), (85, 5)])]),
]


class Command(BaseCommand):
    help = 'Create the public demo accounts with fictional sample data.'

    def add_arguments(self, parser):
        parser.add_argument('--reset', action='store_true', help='Replace the sample data of existing demo accounts.')

    @transaction.atomic
    def handle(self, *args, reset=False, **options):
        today = date.today()
        for index, (key, name, email, password, role, bio, activity, offset, height, goals) in enumerate(ACCOUNTS):
            user = User.objects.filter(email=email).first()
            created = user is None
            if created:
                user = User.objects.create_user(email=email, password=password, full_name=name, role=role, bio=bio,
                                                activity_level=activity, is_staff=role == 'admin', is_superuser=role == 'admin')
            if role == 'professional':
                ProfessionalProfile.objects.get_or_create(user=user, defaults={'professional_type': 'Dual Specialist', 'verified': True})
            if not created and not reset:
                self.stdout.write(f'  kept    {email}')
                continue
            for model in (Goal, WeightEntry, Measurement, NutritionDay, WorkoutSession):
                model.objects.filter(user=user).delete()
            TrackerSettings.objects.get_or_create(user=user)
            self._fill(user, key, index, today, offset, height, goals)
            self.stdout.write(f'  {"created" if created else "reset  "} {email}')
        self.stdout.write(self.style.SUCCESS('Demo accounts ready. Passwords are listed on the login page.'))

    def _fill(self, user, key, index, today, offset, height, goals):
        for position, (title, unit, target, current) in enumerate(goals):
            Goal.objects.create(user=user, client_id=f'{key}-goal-{position}', title=title, unit=unit, target=target,
                                current=current, position=position)
        dates = [today - timedelta(days=days) for days in (28, 21, 14, 7, 0)]
        for position, (day, weight) in enumerate(zip(dates, [78.2, 78, 77.7, 77.9, 77.5])):
            WeightEntry.objects.create(user=user, client_id=f'{key}-weight-{position}', date=day,
                                       weight_kg=round(weight + offset, 1), notes='Morning weigh-in')
        for position, day_index in enumerate([0, 2, 4]):
            Measurement.objects.create(user=user, client_id=f'{key}-measurement-{position}', date=dates[day_index], height=height,
                                       waist=round(84 - day_index * 0.3 + offset * 0.3, 1), chest=98 + day_index * 0.2, hips=96,
                                       notes='Monthly progress check')
        for days_back in range(1, 6):
            day = NutritionDay.objects.create(user=user, date=today - timedelta(days=days_back), is_sample=True)
            for position, (name, cal, protein, carbs, fat) in enumerate(MENUS[(days_back - 1 + index) % len(MENUS)]):
                Meal.objects.create(day=day, client_id=position + 1, name=name, calories=cal, protein=protein,
                                    carbs=carbs, fat=fat, position=position)
        for routine, days_back, minutes, exercises in WORKOUTS:
            started = datetime.combine(today - timedelta(days=days_back), time(18, 0), tzinfo=timezone.utc)
            session = WorkoutSession.objects.create(user=user, client_id=f'session-seed-{key}-{routine}', routine_id=routine,
                                                    started_at=started, duration_min=minutes)
            for exercise_order, (exercise, sets) in enumerate(exercises):
                for set_order, (weight, reps) in enumerate(sets):
                    WorkoutSet.objects.create(session=session, exercise_id=exercise, exercise_order=exercise_order,
                                              set_order=set_order, weight=weight, reps=reps)
