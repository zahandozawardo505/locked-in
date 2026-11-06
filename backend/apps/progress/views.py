from datetime import date as date_type

from rest_framework import status
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView

from . import services


class ProgressDocumentView(APIView):
    """GET or PUT the whole tracker document used by the profile dashboard."""

    def get(self, request):
        return Response(services.export_for(request.user))

    def put(self, request):
        return Response(services.replace_from(request.user, request.data))


class WeightListView(APIView):
    """POST {weight, date?, notes?} logs one weigh-in (kg)."""

    def post(self, request):
        day = None
        if request.data.get('date'):
            try:
                day = date_type.fromisoformat(request.data['date'])
            except (TypeError, ValueError):
                raise ValidationError({'date': 'Use the YYYY-MM-DD format.'})
        entry = services.log_weight(request.user, request.data.get('weight'), day=day, notes=request.data.get('notes') or '')
        return Response(
            {'id': entry.client_id, 'date': entry.date.isoformat(), 'weight': entry.weight_kg, 'notes': entry.notes},
            status=status.HTTP_201_CREATED,
        )


class WeightDetailView(APIView):
    def delete(self, request, client_id):
        if not services.delete_weight(request.user, client_id):
            return Response({'detail': 'Weight entry not found.', 'errors': {}}, status=status.HTTP_404_NOT_FOUND)
        return Response(status=status.HTTP_204_NO_CONTENT)


class GoalProgressView(APIView):
    """PATCH {current} updates progress on one goal."""

    def patch(self, request, client_id):
        goal = services.set_goal_progress(request.user, client_id, request.data.get('current'))
        return Response({'id': goal.client_id, 'current': goal.current})
