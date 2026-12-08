from django.db import models
from django.contrib.auth.models import User


class Partners(models.Model):
    ROLE_CHOICES = (
        ("admin", "Admin"),
        ("partner", "Partner"),
        ("seller", "Seller"),
    )
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='partner')
    name = models.CharField(max_length=255)
    cpf = models.CharField(max_length=255, unique=True)
    email = models.EmailField(max_length=255)
    role = models.CharField(max_length=255, choices=ROLE_CHOICES, default="partner")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name
