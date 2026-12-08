from django.contrib.auth import authenticate
from rest_framework import permissions, status
from rest_framework.authtoken.models import Token
from rest_framework.response import Response
from rest_framework.views import APIView

from .serializers import PartnersSerializer, UserSerializer


class UserRegistrationView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def post(self, request):
        """
        Endpoint para registro de um novo usuário e parceiro associado. Restrito a staff.

        Requisição (POST):
        {
            "cpf": "12345678900",         # CPF do usuário (usado como username)
            "password": "********",       # Senha de acesso
            "email": "exemplo@teste.com", # E-mail do usuário e parceiro
            "name": "João da Silva",      # Nome completo do usuário/parceiro
            "role": "partner"             # Papel do parceiro: 'admin' ou 'partner' (opcional)
        }

        Resposta (201 - Created):
        {
            "message": "Usuário e parceiro criados com sucesso",
            "partner": {
                "id": 1,
                "user": 1,
                "name": "João da Silva",
                "email": "exemplo@teste.com",
                "role": "partner",
            }
        }
        """
        data = request.data
        user_serializer = UserSerializer(data=data)

        if user_serializer.is_valid():
            user = user_serializer.save()
            user.is_active = True
            user.save()

            partner_data = {
                "user": user.id,
                "name": data.get("name"),
                "email": data.get("email"),
                "role": data.get("role", "partner"),
                "cpf": data.get("cpf"),
            }

            partner_serializer = PartnersSerializer(data=partner_data, partial=True)
            if partner_serializer.is_valid():
                partner_serializer.save()
                return Response(
                    {
                        "message": "Usuário criado com sucesso.",
                        "partner": partner_serializer.data,
                    },
                    status=status.HTTP_201_CREATED,
                )

            # Se user foi criado mas partner falhou, deletar o user para evitar inconsistência
            user.delete()
            return Response(partner_serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        return Response(user_serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class LoginView(APIView):
    """
    Endpoint para autenticação do usuário.

    Requisição (POST):
    {
        "cpf": "12345678900",
        "password": "senha123"
    }

    Resposta (200 - OK):
    {
        "token": "abcdefgh1234567890",
        "user": {
            "id": 1,
            "cpf": "12345678900",
            "email": "exemplo@teste.com",
            "name": "João da Silva"
        }
    }

    Resposta (401 - Unauthorized):
    {
        "error": "Credenciais inválidas"
    }
    """

    def post(self, request):
        cpf = request.data.get("cpf")
        password = request.data.get("password")

        if not cpf or not password:
            return Response({"error": "CPF e senha são obrigatórios"}, status=status.HTTP_400_BAD_REQUEST)

        user = authenticate(username=cpf, password=password)

        if user:
            token, _ = Token.objects.get_or_create(user=user)
            return Response({"token": token.key, "partner": PartnersSerializer(user.partner).data})

        return Response({"error": "Credenciais inválidas"}, status=status.HTTP_401_UNAUTHORIZED)


class CurrentUser(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        """
        Endpoint para obter os dados do usuário autenticado.

        Requisição (GET):
        Header: Authorization: Token <token>

        Resposta (200 - OK):
        {
            "id": 1,
            "cpf": "12345678900",
            "email": "exemplo@teste.com",
            "name": "João da Silva"
        }
        """
        partner = request.user.partner
        return Response(PartnersSerializer(partner).data)
