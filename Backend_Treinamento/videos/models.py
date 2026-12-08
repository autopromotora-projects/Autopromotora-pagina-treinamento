from django.db import models


class Video(models.Model):
    ROLE_CHOICES = (
        ("admin", "Admin"),
        ("partner", "Partner"),
        ("seller", "Seller"),
    )
    title = models.CharField(max_length=255)
    bank = models.CharField(max_length=255)
    video_file = models.FileField(upload_to="videos/")
    thumbnail = models.ImageField(upload_to="thumbnails/", null=True, blank=True)
    uploaded_at = models.DateTimeField(auto_now_add=True)
    role = models.CharField(max_length=255, choices=ROLE_CHOICES, default="seller")
    
    def __str__(self):
        return self.title + " - " + self.bank
