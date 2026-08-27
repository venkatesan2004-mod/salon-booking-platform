from rest_framework import generics, permissions, filters, status
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from drf_spectacular.utils import extend_schema
from .models import Staff, StaffWorkingHour, StaffLeave
from .serializers import (
    StaffSerializer, StaffDetailSerializer,
    StaffWorkingHourSerializer, StaffLeaveSerializer
)


class StaffListView(generics.ListAPIView):
    queryset = Staff.objects.filter(status='ACTIVE')
    serializer_class = StaffSerializer
    permission_classes = (permissions.AllowAny,)
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['salon', 'status', 'is_primary']
    search_fields = ['display_name', 'specialization', 'bio']


class StaffDetailView(generics.RetrieveAPIView):
    queryset = Staff.objects.all()
    serializer_class = StaffDetailSerializer
    permission_classes = (permissions.AllowAny,)


class StaffCreateView(generics.CreateAPIView):
    serializer_class = StaffSerializer
    permission_classes = (permissions.IsAuthenticated,)


class StaffUpdateView(generics.UpdateAPIView):
    queryset = Staff.objects.all()
    serializer_class = StaffSerializer
    permission_classes = (permissions.IsAuthenticated,)


class StaffDeleteView(generics.DestroyAPIView):
    queryset = Staff.objects.all()
    permission_classes = (permissions.IsAuthenticated,)


class StaffWorkingHourListView(generics.ListAPIView):
    serializer_class = StaffWorkingHourSerializer
    permission_classes = (permissions.AllowAny,)
    
    def get_queryset(self):
        staff_id = self.kwargs.get('staff_id')
        return StaffWorkingHour.objects.filter(staff_id=staff_id)


class StaffLeaveListView(generics.ListAPIView):
    serializer_class = StaffLeaveSerializer
    permission_classes = (permissions.AllowAny,)
    
    def get_queryset(self):
        staff_id = self.kwargs.get('staff_id')
        return StaffLeave.objects.filter(staff_id=staff_id)