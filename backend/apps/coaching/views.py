from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsProfessional

from . import services
from .serializers import PlanSerializer, StatusSerializer, SubscribeSerializer


class ProfessionalProfileView(APIView):
    """Public page of one professional with their active plans."""
    permission_classes = [AllowAny]

    def get(self, request, professional_id):
        return Response(services.public_profile(professional_id, request.user))


class MyPlansView(APIView):
    permission_classes = [IsProfessional]

    def get(self, request):
        return Response(services.plans_for_owner(request.user))

    def post(self, request):
        serializer = PlanSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        return Response(services.create_plan(request.user, serializer.validated_data), status=status.HTTP_201_CREATED)


class MyPlanView(APIView):
    permission_classes = [IsProfessional]

    def patch(self, request, plan_id):
        serializer = PlanSerializer(data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        return Response(services.update_plan(request.user, plan_id, serializer.validated_data))

    def delete(self, request, plan_id):
        return Response({'result': services.delete_plan(request.user, plan_id)})


class SubscribersView(APIView):
    permission_classes = [IsProfessional]

    def get(self, request):
        return Response(services.subscribers_for_professional(request.user))


class SubscriptionsView(APIView):
    def get(self, request):
        return Response(services.subscriptions_for_member(request.user))

    def post(self, request):
        serializer = SubscribeSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        return Response(services.subscribe(request.user, data['plan'], data['goal'], data['note']),
                        status=status.HTTP_201_CREATED)


class SubscriptionView(APIView):
    def patch(self, request, subscription_id):
        serializer = StatusSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        return Response(services.change_status(request.user, subscription_id, serializer.validated_data['status']))
