from rest_framework import generics, permissions, filters, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Q, Avg
from drf_spectacular.utils import extend_schema, OpenApiParameter
from .models import Salon, SalonCategory
from .serializers import (
    SalonListSerializer, SalonDetailSerializer, 
    SalonCreateUpdateSerializer, SalonCategorySerializer
)
from apps.accounts.permissions import IsSalonOwner, IsAdmin


class SalonCategoryListView(generics.ListAPIView):
    queryset = SalonCategory.objects.filter(is_active=True)
    serializer_class = SalonCategorySerializer
    permission_classes = (permissions.AllowAny,)
    pagination_class = None


class SalonListView(generics.ListAPIView):
    queryset = Salon.objects.filter(status='ACTIVE')
    serializer_class = SalonListSerializer
    permission_classes = (permissions.AllowAny,)
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['city', 'state', 'categories', 'is_featured']
    search_fields = ['name', 'description', 'city', 'address']
    ordering_fields = ['rating', 'created_at', 'name']
    ordering = ['-rating']
    
    @extend_schema(
        summary="List salons",
        description="Get a list of all active salons with filtering and search",
        tags=["Salons"],
        parameters=[
            OpenApiParameter(name='city', description='Filter by city', type=str),
            OpenApiParameter(name='state', description='Filter by state', type=str),
            OpenApiParameter(name='category', description='Filter by category ID', type=str),
            OpenApiParameter(name='search', description='Search in name, description, city', type=str),
            OpenApiParameter(name='ordering', description='Order by rating, created_at, name', type=str),
        ]
    )
    def get(self, request, *args, **kwargs):
        return super().get(request, *args, **kwargs)


class SalonDetailView(generics.RetrieveAPIView):
    queryset = Salon.objects.filter(status='ACTIVE')
    serializer_class = SalonDetailSerializer
    permission_classes = (permissions.AllowAny,)
    lookup_field = 'slug'


class SalonCreateView(generics.CreateAPIView):
    serializer_class = SalonCreateUpdateSerializer
    permission_classes = (permissions.IsAuthenticated, IsSalonOwner)
    
    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)


class SalonUpdateView(generics.UpdateAPIView):
    queryset = Salon.objects.all()
    serializer_class = SalonCreateUpdateSerializer
    permission_classes = (permissions.IsAuthenticated,)
    lookup_field = 'slug'
    
    def get_queryset(self):
        user = self.request.user
        if user.is_admin:
            return Salon.objects.all()
        return Salon.objects.filter(owner=user)


class SalonDeleteView(generics.DestroyAPIView):
    queryset = Salon.objects.all()
    permission_classes = (permissions.IsAuthenticated,)
    lookup_field = 'slug'
    
    def get_queryset(self):
        user = self.request.user
        if user.is_admin:
            return Salon.objects.all()
        return Salon.objects.filter(owner=user)


class SalonStatusUpdateView(APIView):
    permission_classes = (permissions.IsAuthenticated, IsAdmin)
    
    @extend_schema(
        summary="Update salon status",
        description="Admin only - Update salon status (PENDING, ACTIVE, SUSPENDED, CLOSED)",
        tags=["Salons"]
    )
    def patch(self, request, slug):
        try:
            salon = Salon.objects.get(slug=slug)
            status_value = request.data.get('status')
            if status_value not in dict(Salon.Status.choices):
                return Response(
                    {'error': 'Invalid status'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            salon.status = status_value
            salon.save()
            return Response({
                'id': salon.id,
                'name': salon.name,
                'status': salon.status
            })
        except Salon.DoesNotExist:
            return Response(
                {'error': 'Salon not found'},
                status=status.HTTP_404_NOT_FOUND
            )