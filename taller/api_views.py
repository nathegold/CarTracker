from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import CustomUser, Vehiculo, TrabajoReparacion
from .serializers import CustomUserSerializer, VehiculoSerializer, TrabajoReparacionSerializer

class UserViewSet(viewsets.ModelViewSet):
    queryset = CustomUser.objects.all()
    serializer_class = CustomUserSerializer

    def get_queryset(self):
        queryset = super().get_queryset()
        rol = self.request.query_params.get('rol')
        if rol is not None:
            queryset = queryset.filter(rol=rol)
        return queryset

class VehiculoViewSet(viewsets.ModelViewSet):
    queryset = Vehiculo.objects.all()
    serializer_class = VehiculoSerializer

    def get_queryset(self):
        queryset = super().get_queryset()
        # Accept either 'dueño' or 'cliente' to avoid url encoding issues if any
        cliente_id = self.request.query_params.get('dueño')
        if not cliente_id:
            cliente_id = self.request.query_params.get('cliente')
            
        if cliente_id is not None:
            queryset = queryset.filter(dueño_id=cliente_id)
        return queryset

class TrabajoReparacionViewSet(viewsets.ModelViewSet):
    queryset = TrabajoReparacion.objects.all()
    serializer_class = TrabajoReparacionSerializer
