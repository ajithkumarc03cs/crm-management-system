
from django.conf import settings
from django.db import models


class Student(models.Model):

    student_id = models.CharField(
        max_length=20,
        unique=True,
        blank=True
    )

    lead = models.OneToOneField(
        'leads.Lead',
        on_delete=models.PROTECT,
        related_name='student'
    )

    full_name = models.CharField(max_length=150)

    phone = models.CharField(max_length=15)

    email = models.EmailField(
        blank=True,
        null=True
    )

    course = models.CharField(max_length=150)

    registration_date = models.DateTimeField(
        auto_now_add=True
    )

    registered_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='registered_students'
    )

    def save(self, *args, **kwargs):
        if not self.student_id:
            last_student = Student.objects.order_by('-id').first()
            next_id = last_student.id + 1 if last_student else 1
            self.student_id = f"STU{next_id:04d}"

        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.student_id} - {self.full_name}"
