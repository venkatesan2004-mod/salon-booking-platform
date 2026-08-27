from django.contrib import admin
from .models import Staff, StaffWorkingHour, StaffLeave

@admin.register(Staff)
class StaffAdmin(admin.ModelAdmin):
    list_display = ('display_name', 'salon', 'user', 'status', 'experience_years')
    list_filter = ('status', 'is_primary', 'salon')
    search_fields = ('display_name', 'bio', 'specialization')
    filter_horizontal = ('services',)

@admin.register(StaffWorkingHour)
class StaffWorkingHourAdmin(admin.ModelAdmin):
    list_display = ('staff', 'day', 'is_open', 'start_time', 'end_time')
    list_filter = ('is_open', 'day')

@admin.register(StaffLeave)
class StaffLeaveAdmin(admin.ModelAdmin):
    list_display = ('staff', 'leave_date', 'leave_type', 'is_approved')
    list_filter = ('leave_type', 'is_approved')