from rest_framework import generics, permissions, filters, status
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from drf_spectacular.utils import extend_schema
from .models import Service, ServiceCategory
from .serializers import (
    ServiceSerializer, ServiceCreateUpdateSerializer, ServiceCategorySerializer
)


class ServiceCategoryListView(generics.ListAPIView):
    queryset = ServiceCategory.objects.filter(is_active=True)
    serializer_class = ServiceCategorySerializer
    permission_classes = (permissions.AllowAny,)
    pagination_class = None


class ServiceListView(generics.ListAPIView):
    queryset = Service.objects.filter(status='ACTIVE')
    serializer_class = ServiceSerializer
    permission_classes = (permissions.AllowAny,)
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['salon', 'category', 'is_popular']
    search_fields = ['name', 'description']
    ordering_fields = ['price', 'duration_minutes', 'created_at']


class ServiceDetailView(generics.RetrieveAPIView):
    queryset = Service.objects.filter(status='ACTIVE')
    serializer_class = ServiceSerializer
    permission_classes = (permissions.AllowAny,)
    lookup_field = 'slug'


class ServiceCreateView(generics.CreateAPIView):
    serializer_class = ServiceCreateUpdateSerializer
    permission_classes = (permissions.IsAuthenticated,)
    
    def perform_create(self, serializer):
        serializer.save()


class ServiceUpdateView(generics.UpdateAPIView):
    queryset = Service.objects.all()
    serializer_class = ServiceCreateUpdateSerializer
    permission_classes = (permissions.IsAuthenticated,)
    lookup_field = 'slug'


class ServiceDeleteView(generics.DestroyAPIView):
    queryset = Service.objects.all()
    permission_classes = (permissions.IsAuthenticated,)
    lookup_field = 'slug'