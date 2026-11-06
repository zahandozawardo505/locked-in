"""Small helpers shared by every app's API views."""
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import exception_handler as drf_exception_handler


def exception_handler(exc, context):
    """Return errors as {"detail": str, "errors": {field: message}}.

    The React forms show `errors[field]` beside each input and `detail` above
    the form, so every endpoint answers in this one shape.
    """
    response = drf_exception_handler(exc, context)
    if response is None:
        return None
    data = response.data
    if isinstance(data, dict) and set(data) - {'detail'}:
        errors = {key: first_message(value) for key, value in data.items() if key != 'detail'}
        detail = data.get('detail') or next(iter(errors.values()), 'Please check the highlighted fields.')
        response.data = {'detail': str(detail), 'errors': errors}
    elif isinstance(data, list):
        response.data = {'detail': first_message(data), 'errors': {}}
    else:
        response.data = {'detail': str(data.get('detail', data)), 'errors': {}}
    return response


def first_message(value):
    while isinstance(value, (list, tuple)) and value:
        value = value[0]
    if isinstance(value, dict):
        return first_message(next(iter(value.values()), ''))
    return str(value)


def field_errors(errors, detail='Please check the highlighted fields.'):
    return Response({'detail': detail, 'errors': errors}, status=status.HTTP_400_BAD_REQUEST)
