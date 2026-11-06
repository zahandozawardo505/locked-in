from django.db import models


class SiteSettings(models.Model):
    """Site-wide switches set from the admin dashboard. There is only ever one row."""
    announcement_enabled = models.BooleanField(default=True)
    announcement_text = models.CharField(
        max_length=300, blank=True,
        default='⚡ Spring Fitness Challenge is Live! Join workouts & win pro coaching sessions.',
    )
    announcement_type = models.CharField(max_length=10, default='primary')
    allow_registration = models.BooleanField(default=True)
    ai_assistant_enabled = models.BooleanField(default=True)
    site_name = models.CharField(max_length=80, default='Locked-In Fitness')

    class Meta:
        verbose_name_plural = 'site settings'

    @classmethod
    def load(cls):
        settings, _ = cls.objects.get_or_create(pk=1)
        return settings

    def public(self):
        return {
            'announcement': {'enabled': self.announcement_enabled, 'text': self.announcement_text, 'type': self.announcement_type},
            'allowRegistration': self.allow_registration,
            'aiAssistantEnabled': self.ai_assistant_enabled,
            'siteName': self.site_name,
        }


class AdminDocument(models.Model):
    """The admin dashboard's moderation data (reports, applications, audit log).

    frontend/js/pages/admin-store.js keeps it as one object. Real user accounts
    come from /api/site/users/ instead.
    """
    data = models.JSONField()
    updated_at = models.DateTimeField(auto_now=True)
