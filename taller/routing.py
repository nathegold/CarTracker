from django.urls import re_path
from . import consumers

websocket_urlpatterns = [
    # Cuando React se conecte a ws://localhost:8000/ws/taller/
    re_path(r'ws/taller/$', consumers.TallerConsumer.as_asgi()),
]