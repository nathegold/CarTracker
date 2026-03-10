from django.db import models
from django.contrib.auth.models import AbstractUser

class CustomUser(AbstractUser):
    ROLES = (
        ('admin', 'Administrador'),
        ('mecanico', 'Mecánico'),
        ('dueño', 'Dueño'),
    )
    ESTADOS_MECANICO = (
        ('disponible', 'Disponible'),
        ('ocupado', 'Ocupado'),
        ('inactivo', 'Inactivo'),
    )
    
    rol = models.CharField(max_length=20, choices=ROLES, default='dueño')
    telefono = models.CharField(max_length=20, blank=True, null=True)
    
    especialidad = models.CharField(max_length=100, blank=True, null=True)
    estado_mecanico = models.CharField(max_length=20, choices=ESTADOS_MECANICO, default='disponible', blank=True, null=True)

    def __str__(self):
        return f"{self.first_name} {self.last_name} ({self.get_rol_display()})"

class Vehiculo(models.Model):
    CATEGORIAS = (
        ('carro', 'Carro/Sedán'),
        ('camioneta', 'Camioneta/SUV'),
    )
    dueño = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='vehiculos', limit_choices_to={'rol': 'dueño'})
    marca = models.CharField(max_length=50)
    modelo = models.CharField(max_length=50)
    año = models.IntegerField()
    placa = models.CharField(max_length=20, unique=True)
    kilometraje = models.IntegerField()
    categoria = models.CharField(max_length=20, choices=CATEGORIAS)

    def __str__(self):
        return f"{self.marca} {self.modelo} - {self.placa}"

class TrabajoReparacion(models.Model):
    ESTADOS = (
        ('fila', 'En Fila / Diagnóstico'),
        ('repuestos', 'Esperando Repuestos'),
        ('reparacion', 'En Reparación'),
        ('listo', 'Listo para Entrega'),
    )
    
    SERVICIOS = (
        ('motor', 'Mecánica de Motor'),
        ('pintura', 'Latonería y Pintura'),
        ('frenos', 'Frenos y Suspensión'),
        ('mantenimiento', 'Mantenimiento General'),
        ('electrico', 'Sistema Eléctrico'),
    )

    vehiculo = models.ForeignKey(Vehiculo, on_delete=models.CASCADE, related_name='trabajos')
    mecanico_asignado = models.ForeignKey(CustomUser, on_delete=models.SET_NULL, null=True, blank=True, related_name='trabajos_asignados', limit_choices_to={'rol': 'mecanico'})
    mecanicos_adicionales = models.ManyToManyField(CustomUser, blank=True, related_name='trabajos_adicionales', limit_choices_to={'rol': 'mecanico'})
    
    tipo_servicio = models.CharField(max_length=50, choices=SERVICIOS)
    descripcion_problema = models.TextField(help_text="Descripción detallada del problema")
    
    precio_estimado = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    estado = models.CharField(max_length=20, choices=ESTADOS, default='fila')
    
    creado_en = models.DateTimeField(auto_now_add=True)
    actualizado_en = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Trabajo {self.id} - {self.vehiculo.placa}"

