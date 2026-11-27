from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    EscenarioViewSet,
    OpcionesViewSet,
    UsuarioViewSet,
    ProfesionalViewSet,
    ReservaViewSet,
    PublicacionViewSet,
    HistorialTestViewSet,
)

router = DefaultRouter()
router.register(r'escenarios', EscenarioViewSet, basename='escenario')
router.register(r'opciones', OpcionesViewSet, basename='opcion')
router.register(r'usuarios', UsuarioViewSet, basename='usuario')
router.register(r'profesionales', ProfesionalViewSet, basename='profesional')
router.register(r'publicaciones', PublicacionViewSet, basename='publicacion')
router.register(r'historial-tests', HistorialTestViewSet, basename='historial-test')
router.register(r'reservas', ReservaViewSet, basename='reserva')

urlpatterns = [
    path('', include(router.urls)),
]
