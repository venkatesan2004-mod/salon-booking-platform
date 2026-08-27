from django.urls import path
from .views import (
    AppointmentListView, AppointmentCreateView, AppointmentDetailView,
    AppointmentUpdateView, AppointmentCancelView, AppointmentConfirmView,
    AppointmentCompleteView, AppointmentNoShowView
)

app_name = 'appointments'

urlpatterns = [
    path('', AppointmentListView.as_view(), name='list'),
    path('create/', AppointmentCreateView.as_view(), name='create'),
    path('<uuid:pk>/', AppointmentDetailView.as_view(), name='detail'),
    path('<uuid:pk>/update/', AppointmentUpdateView.as_view(), name='update'),
    path('<uuid:pk>/cancel/', AppointmentCancelView.as_view(), name='cancel'),
    path('<uuid:pk>/confirm/', AppointmentConfirmView.as_view(), name='confirm'),
    path('<uuid:pk>/complete/', AppointmentCompleteView.as_view(), name='complete'),
    path('<uuid:pk>/no-show/', AppointmentNoShowView.as_view(), name='no-show'),
]