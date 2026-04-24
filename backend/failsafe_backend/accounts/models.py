from django.contrib.auth.models import AbstractUser
from django.db import models


class CustomUser(AbstractUser):
    """Extended user with institution role."""

    class Role(models.TextChoices):
        FACULTY = "faculty", "Faculty"
        HOD = "hod", "Head of Department"
        ADMIN = "admin", "Admin"

    role = models.CharField(
        max_length=20,
        choices=Role.choices,
        default=Role.FACULTY,
    )
    department = models.CharField(max_length=120, blank=True, default="")
    institution = models.CharField(max_length=200, blank=True, default="")

    REQUIRED_FIELDS = ["email", "role"]

    def __str__(self):
        return f"{self.username} ({self.get_role_display()})"
