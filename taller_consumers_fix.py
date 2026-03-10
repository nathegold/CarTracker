import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from taller.models import TrabajoReparacion, Vehiculo, CustomUser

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
        trabajos = TrabajoReparacion.objects.all().select_related('vehiculo', 'mecanico_asignado')
        return [{
            'id': t.id,
            'placa': t.vehiculo.placa,
            'vehiculo': f"{t.vehiculo.marca} {t.vehiculo.modelo}",
            'mecanico': f"{t.mecanico_asignado.first_name} {t.mecanico_asignado.last_name}" if t.mecanico_asignado else "Sin asignar",
            'estado': t.estado,
            'precio': "0.00",
            'problema': t.tipo_servicio
        } for t in trabajos]

    @database_sync_to_async
    def update_job_status(self, job_id, new_status):
        trabajo = TrabajoReparacion.objects.get(id=job_id)
        trabajo.estado = new_status
        trabajo.save()
        return {}
        
    @database_sync_to_async
    def create_new_job(self, data):
        vehiculo = Vehiculo.objects.get(id=data['vehiculo_id'])
        
        mecanico = None
        if data.get('mecanico_id'):
            mecanico = CustomUser.objects.get(id=data['mecanico_id'])

        trabajo = TrabajoReparacion.objects.create(
            vehiculo=vehiculo,
            mecanico_asignado=mecanico,
            tipo_servicio=data['tipo_servicio'],
            descripcion_problema=data['descripcion_problema'],
            estado='fila'
        )

        return {
            'id': trabajo.id,
            'placa': vehiculo.placa,
            'vehiculo': f"{vehiculo.marca} {vehiculo.modelo}",
            'mecanico': f"{mecanico.first_name} {mecanico.last_name}" if mecanico else "Sin asignar",
            'estado': trabajo.estado,
            'precio': "0.00",
            'problema': trabajo.tipo_servicio
        }

