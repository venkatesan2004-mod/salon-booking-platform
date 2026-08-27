from django.urls import path
from .views import (
    ServiceCategoryListView, ServiceListView, ServiceDetailView,
    ServiceCreateView, ServiceUpdateView, ServiceDeleteView
)

app_name = 'services'

urlpatterns = [
    path('categories/', ServiceCategoryListView.as_view(), name='categories'),
    path('', ServiceListView.as_view(), name='list'),
    path('create/', ServiceCreateView.as_view(), name='create'),
    path('<slug:slug>/', ServiceDetailView.as_view(), name='detail'),
    path('<slug:slug>/update/', ServiceUpdateView.as_view(), name='update'),
    path('<slug:slug>/delete/', ServiceDeleteView.as_view(), name='delete'),
]