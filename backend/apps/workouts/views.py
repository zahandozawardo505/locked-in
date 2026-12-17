from django.http import JsonResponse
from rest_framework.response import Response
from rest_framework.views import APIView

from . import services


class WorkoutHistoryView(APIView):
    """GET or PUT the list of finished workout sessions."""

    def get(self, request):
        return Response(services.history_for(request.user))

    def put(self, request):
        return Response(services.replace_history(request.user, request.data))


class ActiveWorkoutView(APIView):
    """GET, PUT or DELETE the workout in progress."""

    def get(self, request):
        return JsonResponse(services.export_for(request.user)['active'], safe=False)

    def put(self, request):
        return Response(services.save_active(request.user, request.data))

    def delete(self, request):
        services.save_active(request.user, None)
        return JsonResponse(None, safe=False)


class CustomRoutinesView(APIView):
    """GET or PUT the routines this user built."""

    def get(self, request):
        return Response(services.routines_for(request.user))

    def put(self, request):
        return Response(services.replace_routines(request.user, request.data))
