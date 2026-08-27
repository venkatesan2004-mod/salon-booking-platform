from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
import uuid
from apps.accounts.models import User
from apps.salons.models import Salon
from apps.services.models import Service


class Staff(models.Model):
    class Status(models.TextChoices):
        ACTIVE = 'ACTIVE', 'Active'
        INACTIVE = 'INACTIVE', 'Inactive'
        ON_LEAVE = 'ON_LEAVE', 'On Leave'
        TERMINATED = 'TERMINATED', 'Terminated'

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    salon = models.ForeignKey(Salon, on_delete=models.CASCADE, related_name='staff_members')
    user = models.OneToOneField(
        User, on_delete=models.CASCADE, 
        related_name='staff_profile',
        limit_choices_to={'role': User.Role.STAFF}
    )
    
    display_name = models.CharField(max_length=100)
    bio = models.TextField(blank=True)
    specialization = models.CharField(max_length=200, blank=True)
    experience_years = models.PositiveIntegerField(default=0)
    
    profile_image = models.ImageField(upload_to='staff/', null=True, blank=True)
    
    services = models.ManyToManyField(Service, related_name='staff_members', blank=True)
    
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.ACTIVE)
    is_primary = models.BooleanField(default=False)
    
    rating = models.DecimalField(
        max_digits=3, decimal_places=2, 
        default=0.00, 
        validators=[MinValueValidator(0), MaxValueValidator(5)]
    )
    total_reviews = models.PositiveIntegerField(default=0)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'staff'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['salon']),
            models.Index(fields=['status']),
            models.Index(fields=['rating']),
        ]

    def __str__(self):
        return f"{self.display_name} - {self.salon.name}"


class StaffWorkingHour(models.Model):
    class Day(models.TextChoices):
        MONDAY = 'MONDAY', 'Monday'
        TUESDAY = 'TUESDAY', 'Tuesday'
        WEDNESDAY = 'WEDNESDAY', 'Wednesday'
        THURSDAY = 'THURSDAY', 'Thursday'
        FRIDAY = 'FRIDAY', 'Friday'
        SATURDAY = 'SATURDAY', 'Saturday'
        SUNDAY = 'SUNDAY', 'Sunday'

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    staff = models.ForeignKey(Staff, on_delete=models.CASCADE, related_name='working_hours')
    day = models.CharField(max_length=10, choices=Day.choices)
    is_open = models.BooleanField(default=True)
    start_time = models.TimeField(null=True, blank=True)
    end_time = models.TimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'staff_working_hours'
        unique_together = ['staff', 'day']
        ordering = ['day']

    def __str__(self):
        if self.is_open:
            return f"{self.staff.display_name} - {self.get_day_display()}: {self.start_time} - {self.end_time}"
        return f"{self.staff.display_name} - {self.get_day_display()}: Off"


class StaffLeave(models.Model):
    class LeaveType(models.TextChoices):
        FULL_DAY = 'FULL_DAY', 'Full Day'
        HALF_DAY = 'HALF_DAY', 'Half Day'
        SHIFT = 'SHIFT', 'Shift'

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    staff = models.ForeignKey(Staff, on_delete=models.CASCADE, related_name='leaves')
    
    leave_type = models.CharField(max_length=20, choices=LeaveType.choices, default=LeaveType.FULL_DAY)
    leave_date = models.DateField()
    start_time = models.TimeField(null=True, blank=True)
    end_time = models.TimeField(null=True, blank=True)
    
    reason = models.TextField()
    is_approved = models.BooleanField(default=False)
    approved_by = models.ForeignKey(
        User, on_delete=models.SET_NULL, 
        null=True, blank=True, 
        related_name='approved_leaves'
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'staff_leaves'
        ordering = ['-leave_date']
        indexes = [
            models.Index(fields=['staff', 'leave_date']),
            models.Index(fields=['is_approved']),
        ]

    def __str__(self):
        return f"{self.staff.display_name} - {self.leave_date} ({self.get_leave_type_display()})"

    def is_full_day(self):
        return self.leave_type == self.LeaveType.FULL_DAY

    def is_half_day(self):
        return self.leave_type == self.LeaveType.HALF_DAY