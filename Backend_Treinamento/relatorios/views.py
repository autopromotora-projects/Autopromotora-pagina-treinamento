from rest_framework import viewsets

from .models import Relatorio
from .serializers import RelatorioSerializer


class RelatorioViewSet(viewsets.ModelViewSet):
    serializer_class = RelatorioSerializer

    def get_queryset(self):
        queryset = Relatorio.objects.all().order_by("-uploaded_at")
        bank = self.request.query_params.get("bank")
        if bank:
            queryset = queryset.filter(bank__iexact=bank) 
        return queryset
