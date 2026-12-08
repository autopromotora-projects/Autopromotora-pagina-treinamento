from django.contrib.auth.models import User
from django.db import IntegrityError
from rest_framework import serializers

from .models import Partners


class UserSerializer(serializers.ModelSerializer):
    cpf = serializers.CharField(source="username")
    name = serializers.CharField(source="first_name")

    class Meta:
        model = User
        fields = ["id", "cpf", "email", "name", "password"]
        extra_kwargs = {"password": {"write_only": True}}

    def create(self, validated_data):
        # Como usamos "source", temos que acessar os campos aninhados
        try:
            user = User.objects.create_user(**validated_data)
            return user
        except IntegrityError:
            raise serializers.ValidationError({"detail": "Erro de integridade: o CPF já está registrado."})
        except Exception as e:
            raise serializers.ValidationError({"detail": str(e)})


class PartnersSerializer(serializers.ModelSerializer):
    cpf = serializers.CharField(write_only=True, required=True)

    class Meta:
        model = Partners
        fields = ["user", "name", "cpf", "role", "email", "created_at"]
        read_only_fields = ["created_at"]
