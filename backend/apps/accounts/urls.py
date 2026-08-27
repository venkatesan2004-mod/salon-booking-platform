from django.urls import path
from .views import (
    RegisterView, LoginView, LogoutView, RefreshTokenView,
    MeView, ChangePasswordView, UpdateProfileView,
    UserListView, UserDetailView
)

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),
    path('logout/', LogoutView.as_view(), name='logout'),
    path('refresh/', RefreshTokenView.as_view(), name='refresh'),
    path('me/', MeView.as_view(), name='me'),
    path('change-password/', ChangePasswordView.as_view(), name='change-password'),
    path('update-profile/', UpdateProfileView.as_view(), name='update-profile'),
    path('users/', UserListView.as_view(), name='users'),
    path('users/<uuid:pk>/', UserDetailView.as_view(), name='user-detail'),
]