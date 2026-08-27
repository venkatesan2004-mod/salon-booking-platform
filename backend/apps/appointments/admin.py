from django.contrib import admin
from .models import Appointment

@admin.register(Appointment)
class AppointmentAdmin(admin.ModelAdmin):
    list_display = ('customer', 'salon', 'service', 'staff', 'appointment_date', 'status')
    list_filter = ('status', 'appointment_date', 'salon')
    search_fields = ('customer__email', 'customer__first_name', 'service__name')
    readonly_fields = ('created_at', 'updated_at')