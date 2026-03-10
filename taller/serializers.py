import json
from rest_framework import serializers
from .models import CustomUser, Vehiculo, TrabajoReparacion

class CustomUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomUser
        fields = ['id', 'username', 'first_name', 'last_name', 'email', 'rol', 'telefono', 'especialidad', 'estado_mecanico', 'is_active']
        extra_kwargs = {
            'password': {'write_only': True, 'required': False}
        }

    def create(self, validated_data):
        user = super().create(validated_data)
        if 'password' in validated_data:
            user.set_password(validated_data['password'])
            user.save()
        return user

class VehiculoSerializer(serializers.ModelSerializer):
    dueño_nombre = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = Vehiculo
        fields = ['id', 'dueño', 'dueño_nombre', 'marca', 'modelo', 'año', 'placa', 'kilometraje', 'categoria']

    def get_dueño_nombre(self, obj):
        return f"{obj.dueño.first_name} {obj.dueño.last_name}"

class TrabajoReparacionSerializer(serializers.ModelSerializer):
    class Meta:
        model = TrabajoReparacion
        fields = ['id', 'vehiculo', 'mecanico_asignado', 'mecanicos_adicionales', 'tipo_servicio', 'descripcion_problema', 'precio_estimado', 'estado', 'creado_en', 'actualizado_en']

