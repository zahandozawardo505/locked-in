from django.contrib.auth.base_user import BaseUserManager
from django.contrib.auth.models import AbstractUser
from django.db import models

ACTIVITY_LEVELS = ['Sedentary', 'Lightly active', 'Moderately active', 'Very active']


class UserManager(BaseUserManager):
    use_in_migrations = True

    def create_user(self, email, password=None, **extra):
        if not email:
            raise ValueError('Users must have an email address.')
        user = self.model(email=self.normalize_email(email).lower(), **extra)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra):
        extra.setdefault('is_staff', True)
        extra.setdefault('is_superuser', True)
        extra.setdefault('role', User.Role.ADMIN)
        return self.create_user(email, password, **extra)


class User(AbstractUser):
    """A Locked-In account. People sign in with their email address."""

    class Role(models.TextChoices):
        MEMBER = 'member', 'Member'
        PROFESSIONAL = 'professional', 'Professional'
        ADMIN = 'admin', 'Admin'

    username = None
    first_name = None
    last_name = None
    email = models.EmailField('email address', unique=True, max_length=254)
    full_name = models.CharField(max_length=100)
    role = models.CharField(max_length=20, choices=Role.choices, default=Role.MEMBER)
    bio = models.CharField(max_length=500, blank=True)
    profile_picture = models.TextField(blank=True, default='')
    activity_level = models.CharField(
        max_length=20, blank=True, choices=[(level, level) for level in ACTIVITY_LEVELS],
    )

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['full_name']
    objects = UserManager()

    class Meta:
        ordering = ['id']

    def __str__(self):
        return f'{self.full_name} <{self.email}>'

    @property
    def is_professional(self):
        return self.role == self.Role.PROFESSIONAL

    @property
    def is_platform_admin(self):
        return self.role == self.Role.ADMIN
