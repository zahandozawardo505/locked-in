from datetime import date as date_type

from rest_framework import status
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView

from . import services


class NutritionDocumentView(APIView):
    """GET or PUT the whole food diary used by the tracker page."""

    def get(self, request):
        return Response(services.export_for(request.user))

    def put(self, request):
        return Response(services.replace_from(request.user, request.data))


class MealListView(APIView):
    """POST {name, cal, protein?, carbs?, fat?, date?} adds one food."""

    def post(self, request):
        day = None
        if request.data.get('date'):
            try:
                day = date_type.fromisoformat(request.data['date'])
            except (TypeError, ValueError):
                raise ValidationError({'date': 'Use the YYYY-MM-DD format.'})
        data = request.data
        meal = services.add_meal(
            request.user, data.get('name'), data.get('cal'), data.get('protein', 0), data.get('carbs', 0), data.get('fat', 0), day=day,
        )
        return Response({'id': meal.client_id, 'date': meal.day.date.isoformat(), 'name': meal.name}, status=status.HTTP_201_CREATED)
