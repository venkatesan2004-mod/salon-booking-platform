from django.urls import path
from .views import (
    StaffListView, StaffDetailView, StaffCreateView,
    StaffUpdateView, StaffDeleteView,
    StaffWorkingHourListView, StaffLeaveListView
)

app_name = 'staff'

urlpatterns = [
    path('', StaffListView.as_view(), name='list'),
    path('create/', StaffCreateView.as_view(), name='create'),
    path('<uuid:pk>/', StaffDetailView.as_view(), name='detail'),
    path('<uuid:pk>/update/', StaffUpdateView.as_view(), name='update'),
    path('<uuid:pk>/delete/', StaffDeleteView.as_view(), name='delete'),
    path('<uuid:staff_id>/working-hours/', StaffWorkingHourListView.as_view(), name='working-hours'),
    path('<uuid:staff_id>/leaves/', StaffLeaveListView.as_view(), name='leaves'),
]