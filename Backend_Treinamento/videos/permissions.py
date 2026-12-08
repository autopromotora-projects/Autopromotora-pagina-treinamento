from rest_framework import permissions


class IsAdminOrReadOnly(permissions.BasePermission):
    """
    Permite apenas que admins executem métodos de escrita.
    Usuários autenticados comuns só podem ler.
    """

    def has_permission(self, request, view):
        # Métodos seguros: GET, HEAD, OPTIONS
        if request.method in permissions.SAFE_METHODS:
            return True

        # Permitir métodos de escrita apenas para admin
        return request.user and request.user.is_authenticated and (request.user.is_staff or request.user.is_superuser)
