from django.db.models import Q
from rest_framework import status, viewsets
from rest_framework.response import Response

from .models import Video
from .permissions import IsAdminOrReadOnly
from .serializers import VideoSerializer


class VideoViewSet(viewsets.ModelViewSet):
    queryset = Video.objects.all()
    serializer_class = VideoSerializer
    permission_classes = [IsAdminOrReadOnly]

    def get_queryset(self):
        user = self.request.user

        try:
            role = user.partner.role
        except Exception:
            role = "seller"

        bank = self.request.query_params.get("bank")
        filters = Q()
        if bank:
            filters &= Q(bank=bank)

        if role == "admin":
            pass
        elif role == "partner":
            filters &= Q(role__in=["partner", "seller"])
        else:
            filters &= Q(role="seller")

        return Video.objects.filter(filters)

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        return Response(
            {"message": "Vídeo enviado com sucesso!"},
            status=status.HTTP_201_CREATED,
        )

    def update(self, request, *args, **kwargs):
        return super().update(request, *args, **kwargs)

    def destroy(self, request, *args, **kwargs):
        return super().destroy(request, *args, **kwargs)
