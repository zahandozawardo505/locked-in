from django.conf import settings
from django.db import models

PROFESSIONAL_TYPES = ['Personal Trainer', 'Sports Nutritionist', 'Dual Specialist']


class ProfessionalProfile(models.Model):
    """Extra details for accounts whose role is "professional"."""
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='professional_profile')
    professional_type = models.CharField(max_length=30, choices=[(kind, kind) for kind in PROFESSIONAL_TYPES])
    # Set by an administrator after checking credentials.
    verified = models.BooleanField(default=False)
    # Details from the sign-up form: phone, experience, specialties, certifications, rate.
    application = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'{self.user.full_name} ({self.professional_type})'


class PortalDocument(models.Model):
    """The Pro Portal's clients, plans and finances, stored as one JSON document.

    The portal UI (frontend/js/pages/specialist-store.js) keeps a single object.
    Splitting it into Client / Plan / Payment tables is a good next task once
    the coaching app links members to professionals.
    """
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='portal_document')
    data = models.JSONField()
    updated_at = models.DateTimeField(auto_now=True)
