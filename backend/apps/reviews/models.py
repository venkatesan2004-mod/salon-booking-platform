from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
import uuid
from apps.accounts.models import User
from apps.salons.models import Salon
from apps.appointments.models import Appointment


class Review(models.Model):
    class Status(models.TextChoices):
        PENDING = 'PENDING', 'Pending'
        APPROVED = 'APPROVED', 'Approved'
        REJECTED = 'REJECTED', 'Rejected'

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    customer = models.ForeignKey(User, on_delete=models.CASCADE, related_name='reviews')
    salon = models.ForeignKey(Salon, on_delete=models.CASCADE, related_name='reviews')
    appointment = models.OneToOneField(
        Appointment, on_delete=models.CASCADE, 
        related_name='review',
        limit_choices_to={'status': Appointment.Status.COMPLETED}
    )
    
    rating = models.PositiveIntegerField(validators=[MinValueValidator(1), MaxValueValidator(5)])
    comment = models.TextField()
    
    staff_rating = models.PositiveIntegerField(null=True, blank=True, validators=[MinValueValidator(1), MaxValueValidator(5)])
    staff_comment = models.TextField(blank=True)
    
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)
    
    is_verified = models.BooleanField(default=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'reviews'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['salon', 'status']),
            models.Index(fields=['customer']),
            models.Index(fields=['rating']),
        ]

    def __str__(self):
        return f"{self.customer.email} - {self.salon.name} - {self.rating}★"

    def save(self, *args, **kwargs):
        if self.status == self.Status.APPROVED:
            # Update salon rating
            self.salon.total_reviews += 1
            # Calculate new average
            avg_rating = Review.objects.filter(
                salon=self.salon, 
                status=self.Status.APPROVED
            ).aggregate(models.Avg('rating'))['rating__avg']
            self.salon.rating = avg_rating or 0
            self.salon.save()
        super().save(*args, **kwargs)