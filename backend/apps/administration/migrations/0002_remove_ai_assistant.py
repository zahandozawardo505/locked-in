"""Remove the AI assistant.

The project dropped the AI companion, and its app (apps.ai_assistant) is gone.
This removes the admin switch for it and the app's old tables and migration
records from databases that already had them. On a new database the tables
never existed, so the DROP statements do nothing.
"""
from django.db import migrations

OLD_TABLES = [
    'ai_assistant_assistantaction',
    'ai_assistant_message',
    'ai_assistant_conversation',
    'ai_assistant_assistantsettings',
]

DROP_OLD_TABLES = [f'DROP TABLE IF EXISTS {table};' for table in OLD_TABLES]
FORGET_OLD_MIGRATIONS = "DELETE FROM django_migrations WHERE app = 'ai_assistant';"


class Migration(migrations.Migration):

    dependencies = [
        ("administration", "0001_initial"),
    ]

    operations = [
        migrations.RemoveField(
            model_name="sitesettings",
            name="ai_assistant_enabled",
        ),
        migrations.RunSQL(DROP_OLD_TABLES + [FORGET_OLD_MIGRATIONS], reverse_sql=migrations.RunSQL.noop),
    ]
