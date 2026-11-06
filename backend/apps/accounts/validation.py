"""Validation rules shared with the React forms (js/pages/registration-validation.js)."""
import re

EMAIL_RE = re.compile(r'^[^\s@]+@[^\s@]+\.[^\s@]+$')


def name_error(value):
    name = (value or '').strip()
    if len(name) < 2 or len(name) > 100:
        return 'Enter a name between 2 and 100 characters.'
    return None


def email_error(value):
    email = (value or '').strip()
    if not email or len(email) > 254 or not EMAIL_RE.match(email):
        return 'Enter a valid email address, such as name@example.com.'
    return None


def password_error(value):
    if not isinstance(value, str) or len(value) < 8 or len(value) > 128:
        return 'Use between 8 and 128 characters.'
    if not re.search(r'[a-zA-Z]', value) or not re.search(r'[0-9]', value):
        return 'Include at least one letter and one number.'
    if re.search(r'\s', value):
        return 'Your password cannot contain spaces.'
    return None
