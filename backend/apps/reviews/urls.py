from django.urls import path
from .views import (
    ReviewListView, ReviewCreateView, ReviewDetailView,
    ReviewUpdateView, ReviewDeleteView
)

app_name = 'reviews'

urlpatterns = [
    path('', ReviewListView.as_view(), name='list'),
    path('create/', ReviewCreateView.as_view(), name='create'),
    path('<uuid:pk>/', ReviewDetailView.as_view(), name='detail'),
    path('<uuid:pk>/update/', ReviewUpdateView.as_view(), name='update'),
    path('<uuid:pk>/delete/', ReviewDeleteView.as_view(), name='delete'),
]