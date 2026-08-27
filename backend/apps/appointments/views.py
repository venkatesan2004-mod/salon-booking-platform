from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db import transaction
from django.utils import timezone
from drf_spectacular.utils import extend_schema
from .models import Appointment
from .serializers import (
    AppointmentSerializer, AppointmentCreateSerializer,
    AppointmentUpdateSerializer
)
from apps.accounts.permissions import IsCustomer, IsSalonOwnerOrManager


class AppointmentListView(generics.ListAPIView):
    serializer_class = AppointmentSerializer
    permission_classes = (permissions.IsAuthenticated,)
    
    def get_queryset(self):
        user = self.request.user
        if user.is_admin:
            return Appointment.objects.all()
        elif user.is_customer:
            return Appointment.objects.filter(customer=user)
        elif user.is_salon_owner or user.is_salon_manager:
            # Get appointments for salons owned/managed by user
            salons = user.owned_salons.all()
            return Appointment.objects.filter(salon__in=salons)
        else:
            return Appointment.objects.none()


class AppointmentCreateView(generics.CreateAPIView):
    serializer_class = AppointmentCreateSerializer
    permission_classes = (permissions.IsAuthenticated, IsCustomer)
    
    def perform_create(self, serializer):
        serializer.save()
    
    @extend_schema(
        summary="Create a new appointment",
        description="Create a new appointment with double booking prevention",
        tags=["Appointments"]
    )
    def post(self, request, *args, **kwargs):
        return super().post(request, *args, **kwargs)


class AppointmentDetailView(generics.RetrieveAPIView):
    queryset = Appointment.objects.all()
    serializer_class = AppointmentSerializer
    permission_classes = (permissions.IsAuthenticated,)
    
    def get_queryset(self):
        user = self.request.user
        if user.is_admin:
            return Appointment.objects.all()
        elif user.is_customer:
            return Appointment.objects.filter(customer=user)
        elif user.is_salon_owner or user.is_salon_manager:
            salons = user.owned_salons.all()
            return Appointment.objects.filter(salon__in=salons)
        return Appointment.objects.none()


class AppointmentUpdateView(generics.UpdateAPIView):
    queryset = Appointment.objects.all()
    serializer_class = AppointmentUpdateSerializer
    permission_classes = (permissions.IsAuthenticated,)


class AppointmentCancelView(APIView):
    permission_classes = (permissions.IsAuthenticated,)
    
    @extend_schema(
        summary="Cancel an appointment",
        description="Cancel an appointment with reason",
        tags=["Appointments"]
    )
    def post(self, request, pk):
        try:
            appointment = Appointment.objects.get(pk=pk)
            
            # Check permissions
            if not (request.user.is_admin or 
                   request.user == appointment.customer or
                   request.user in [appointment.salon.owner]):
                return Response(
                    {'error': 'Permission denied'},
                    status=status.HTTP_403_FORBIDDEN
                )
            
            if appointment.status in ['COMPLETED', 'CANCELLED', 'NO_SHOW']:
                return Response(
                    {'error': f'Cannot cancel {appointment.get_status_display()} appointment'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            appointment.status = Appointment.Status.CANCELLED
            appointment.cancelled_at = timezone.now()
            appointment.cancelled_by = request.user
            appointment.cancellation_reason = request.data.get('reason', '')
            appointment.save()
            
            return Response({
                'message': 'Appointment cancelled successfully',
                'appointment': AppointmentSerializer(appointment).data
            })
        except Appointment.DoesNotExist:
            return Response(
                {'error': 'Appointment not found'},
                status=status.HTTP_404_NOT_FOUND
            )


class AppointmentConfirmView(APIView):
    permission_classes = (permissions.IsAuthenticated, IsSalonOwnerOrManager)
    
    @extend_schema(
        summary="Confirm an appointment",
        description="Confirm a pending appointment",
        tags=["Appointments"]
    )
    def post(self, request, pk):
        try:
            appointment = Appointment.objects.get(pk=pk)
            
            if appointment.status != Appointment.Status.PENDING:
                return Response(
                    {'error': f'Cannot confirm {appointment.get_status_display()} appointment'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            appointment.status = Appointment.Status.CONFIRMED
            appointment.confirmed_at = timezone.now()
            appointment.save()
            
            return Response({
                'message': 'Appointment confirmed successfully',
                'appointment': AppointmentSerializer(appointment).data
            })
        except Appointment.DoesNotExist:
            return Response(
                {'error': 'Appointment not found'},
                status=status.HTTP_404_NOT_FOUND
            )


class AppointmentCompleteView(APIView):
    permission_classes = (permissions.IsAuthenticated, IsSalonOwnerOrManager)
    
    @extend_schema(
        summary="Complete an appointment",
        description="Mark an appointment as completed",
        tags=["Appointments"]
    )
    def post(self, request, pk):
        try:
            appointment = Appointment.objects.get(pk=pk)
            
            if appointment.status != Appointment.Status.CONFIRMED:
                return Response(
                    {'error': f'Cannot complete {appointment.get_status_display()} appointment'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            appointment.status = Appointment.Status.COMPLETED
            appointment.completed_at = timezone.now()
            appointment.save()
            
            return Response({
                'message': 'Appointment completed successfully',
                'appointment': AppointmentSerializer(appointment).data
            })
        except Appointment.DoesNotExist:
            return Response(
                {'error': 'Appointment not found'},
                status=status.HTTP_404_NOT_FOUND
            )


class AppointmentNoShowView(APIView):
    permission_classes = (permissions.IsAuthenticated, IsSalonOwnerOrManager)
    
    @extend_schema(
        summary="Mark as no-show",
        description="Mark an appointment as no-show",
        tags=["Appointments"]
    )
    def post(self, request, pk):
        try:
            appointment = Appointment.objects.get(pk=pk)
            
            if appointment.status not in ['PENDING', 'CONFIRMED']:
                return Response(
                    {'error': f'Cannot mark {appointment.get_status_display()} appointment as no-show'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            appointment.status = Appointment.Status.NO_SHOW
            appointment.no_show_at = timezone.now()
            appointment.save()
            
            return Response({
                'message': 'Appointment marked as no-show',
                'appointment': AppointmentSerializer(appointment).data
            })
        except Appointment.DoesNotExist:
            return Response(
                {'error': 'Appointment not found'},
                status=status.HTTP_404_NOT_FOUND
            )