from django.urls import path
from .views import AvailabilitySlotsView

app_name = 'availability'

urlpatterns = [
    path('slots/', AvailabilitySlotsView.as_view(), name='slots'),
]