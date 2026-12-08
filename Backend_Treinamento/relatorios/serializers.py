from rest_framework import serializers

from .models import Relatorio


class RelatorioSerializer(serializers.ModelSerializer):
    class Meta:
        model = Relatorio
        fields = ["id", "title", "bank", "file", "uploaded_at"]
