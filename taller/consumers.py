import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from .models import TrabajoReparacion, Vehiculo, CustomUser

class TallerConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.room_group_name = 'taller_general'
        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )
        await self.accept()

        jobs = await self.get_all_jobs()
        await self.send(text_data=json.dumps({'action': 'load_all', 'data': jobs}))

    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(
            self.room_group_name,
            self.channel_name
        )

    async def receive(self, text_data):
        data = json.loads(text_data)
        action = data.get('action')

        if action == 'get_all':
            jobs = await self.get_all_jobs()
            await self.send(text_data=json.dumps({'action': 'load_all', 'data': jobs}))

        elif action == 'update_status':
            job_id = data.get('job_id')
            new_status = data.get('new_status')
            job_data = await self.update_job_status(job_id, new_status)

            await self.channel_layer.group_send(
                self.room_group_name,
                {
                    'type': 'broadcast_update',
                    'job_id': job_id,
                    'new_status': new_status,
                    'job_data': job_data
                }
            )

        elif action == 'create_job':
            job_payload = data.get('data')
            new_job_data = await self.create_new_job(job_payload)

            await self.channel_layer.group_send(
                self.room_group_name,
                {
                    'type': 'broadcast_new_job',
                    'job_data': new_job_data
                }
            )

    async def broadcast_update(self, event):
        await self.send(text_data=json.dumps({
            'action': 'status_updated',
            'job_id': event['job_id'],
            'new_status': event['new_status']
        }))

    async def broadcast_new_job(self, event):
        await self.send(text_data=json.dumps({
            'action': 'job_created',
            'job_data': event['job_data']
        }))

    @database_sync_to_async
    def get_all_jobs(self):
        trabajos = TrabajoReparacion.objects.all().prefetch_related('vehiculo', 'mecanico_asignado', 'mecanicos_adicionales')
        res = []
        for t in trabajos:
            mecanicos_str = "Sin asignar"
            nombres = []
            if t.mecanico_asignado:
                nombres = [f"{t.mecanico_asignado.first_name} {t.mecanico_asignado.last_name}"]
                for m_ad in t.mecanicos_adicionales.all():
                    nombres.append(f"{m_ad.first_name} {m_ad.last_name}")

                if len(nombres) > 1:
                    mecanicos_str = f"{nombres[0]} y {len(nombres)-1} más"
                else:
                    mecanicos_str = nombres[0]

            res.append({
                'id': t.id,
                'placa': t.vehiculo.placa,
                'marca': t.vehiculo.marca,
                'modelo': t.vehiculo.modelo,
                'ano': t.vehiculo.año,
                'cliente_nombre': f"{t.vehiculo.dueño.first_name} {t.vehiculo.dueño.last_name}",
                'cliente_correo': t.vehiculo.dueño.email,
                'cliente_telefono': t.vehiculo.dueño.telefono,
                'vehiculo': f"{t.vehiculo.marca} {t.vehiculo.modelo}",
                'mecanico': mecanicos_str,
                'mecanicos_completos': nombres,
                'descripcion_problema': t.descripcion_problema,
                'estado': t.estado,
                'precio': str(t.precio_estimado) if t.precio_estimado else "0.00",
                'problema': t.tipo_servicio
            })
        return res

    @database_sync_to_async
    def update_job_status(self, job_id, new_status):
        trabajo = TrabajoReparacion.objects.get(id=job_id)
        trabajo.estado = new_status
        trabajo.save()
        return {}

    @database_sync_to_async
    def create_new_job(self, data):
        vehiculo = Vehiculo.objects.get(id=data['vehiculo_id'])

        mecanicos_ids = data.get('mecanicos', [])

        mecanico_principal = None
        if mecanicos_ids:
            mecanico_principal = CustomUser.objects.get(id=mecanicos_ids[0])

        trabajo = TrabajoReparacion.objects.create(
            vehiculo=vehiculo,
            mecanico_asignado=mecanico_principal,
            tipo_servicio=data['tipo_servicio'],
            descripcion_problema=data['descripcion_problema'],
            estado='fila'
        )

        nombres = []
        if len(mecanicos_ids) > 1:
            trabajo.mecanicos_adicionales.set(mecanicos_ids[1:])

        mecanicos_str = "Sin asignar"
        if mecanico_principal:
            nombres = [f"{mecanico_principal.first_name} {mecanico_principal.last_name}"]
            adicionales = trabajo.mecanicos_adicionales.all()
            for m_ad in adicionales:
                 nombres.append(f"{m_ad.first_name} {m_ad.last_name}")
            if len(nombres) > 1:
                 mecanicos_str = f"{nombres[0]} y {len(nombres)-1} más"
            else:
                 mecanicos_str = nombres[0]

        return {
            'id': trabajo.id,
            'placa': vehiculo.placa,
            'marca': vehiculo.marca,
            'modelo': vehiculo.modelo,
            'ano': vehiculo.año,
            'cliente_nombre': f"{vehiculo.dueño.first_name} {vehiculo.dueño.last_name}",
            'cliente_correo': vehiculo.dueño.email,
            'cliente_telefono': vehiculo.dueño.telefono,
            'vehiculo': f"{vehiculo.marca} {vehiculo.modelo}",
            'mecanico': mecanicos_str,
            'mecanicos_completos': nombres,
            'descripcion_problema': trabajo.descripcion_problema,
            'estado': trabajo.estado,
            'precio': str(trabajo.precio_estimado) if trabajo.precio_estimado else "0.00",
            'problema': trabajo.tipo_servicio
        }
