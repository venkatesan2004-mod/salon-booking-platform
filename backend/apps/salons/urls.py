from django.urls import path
from .views import (
    SalonCategoryListView, SalonListView, SalonDetailView,
    SalonCreateView, SalonUpdateView, SalonDeleteView,
    SalonStatusUpdateView
)

app_name = 'salons'

urlpatterns = [
    path('categories/', SalonCategoryListView.as_view(), name='categories'),
    path('', SalonListView.as_view(), name='list'),
    path('create/', SalonCreateView.as_view(), name='create'),
    path('<slug:slug>/', SalonDetailView.as_view(), name='detail'),
    path('<slug:slug>/update/', SalonUpdateView.as_view(), name='update'),
    path('<slug:slug>/delete/', SalonDeleteView.as_view(), name='delete'),
    path('<slug:slug>/status/', SalonStatusUpdateView.as_view(), name='status'),
]