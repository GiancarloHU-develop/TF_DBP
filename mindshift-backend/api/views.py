from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.decorators import action
from .models import Usuario, Escenario, Opciones, Profesional, Reserva, Publicacion, HistorialTest
from .serializers import (
    UsuarioSerializer, EscenarioSerializer, OpcionesSerializer,
    ProfesionalSerializer, ReservaSerializer, PublicacionSerializer,
    HistorialTestSerializer
)
from .credenciales import verificar
from .niveles import calcular_nivel

CREDENCIALES_INVALIDAS = {"error": "Credenciales inválidas"}

def historial_de(usuario):
    return HistorialTestSerializer(usuario.historial.all(), many=True).data


class UsuarioViewSet(viewsets.ModelViewSet):
    queryset = Usuario.objects.all()
    serializer_class = UsuarioSerializer

    @action(detail=False, methods=['post'], url_path='registro')
    def registro(self, request):
        try:
            puntaje = int(request.data.get('puntaje', 0))
        except (ValueError, TypeError):
            puntaje = 0

        nivel = calcular_nivel(puntaje)

        datos = {
            'nombreUsuario': request.data.get('nombre'),
            'apellidoUsuario': request.data.get('apellido'),
            'correoUsuario': request.data.get('email'),
            'telefonoUsuario': request.data.get('telefono'),
            'clave': request.data.get('password'),
            'nivel_riesgo': nivel,
            'generoUsuario': request.data.get('genero', '')
        }

        serializer = UsuarioSerializer(data=datos)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        usuario = serializer.save()
        HistorialTest.objects.create(
            idUsuario=usuario, puntuacion_total=puntaje, nivel_carga_calculado=nivel
        )
        return Response({
            "status": "Éxito",
            "id": usuario.id,
            "nombres": usuario.nombreUsuario,
            "apellido": usuario.apellidoUsuario,
            "correo": usuario.correoUsuario,
            "nivel_riesgo": usuario.nivel_riesgo,
            "puntaje": puntaje,
            "historial": historial_de(usuario)
        }, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=['post'], url_path='login')
    def login(self, request):
        correo = request.data.get('username')
        password = request.data.get('password')
        usuario = Usuario.objects.filter(correoUsuario=correo).first()

        if not usuario or not verificar(usuario, 'clave', password):
            return Response(CREDENCIALES_INVALIDAS, status=status.HTTP_401_UNAUTHORIZED)

        return Response({
            "status": "Login exitoso",
            "id": usuario.id,
            "nombres": usuario.nombreUsuario,
            "apellido": usuario.apellidoUsuario,
            "correo": usuario.correoUsuario,
            "nivel_riesgo": usuario.nivel_riesgo,
            "historial": historial_de(usuario)
        }, status=status.HTTP_200_OK)

class EscenarioViewSet(viewsets.ModelViewSet):
    queryset = Escenario.objects.all().order_by('orden')
    serializer_class = EscenarioSerializer

class OpcionesViewSet(viewsets.ModelViewSet):
    queryset = Opciones.objects.all()
    serializer_class = OpcionesSerializer

class ProfesionalViewSet(viewsets.ModelViewSet):
    queryset = Profesional.objects.all()
    serializer_class = ProfesionalSerializer

    @action(detail=False, methods=['get'], url_path='buscar')
    def buscar(self, request):
        especialidad = request.query_params.get('especialidad')
        profesionales = Profesional.objects.all()
        if especialidad:
            profesionales = profesionales.filter(especialidad__icontains=especialidad)
        return Response(ProfesionalSerializer(profesionales, many=True).data)

    @action(detail=False, methods=['post'], url_path='login')
    def login(self, request):
        correo = request.data.get('username')
        password = request.data.get('password')
        p = Profesional.objects.filter(correoProfesional=correo).first()

        if not p or not verificar(p, 'clave', password):
            return Response(CREDENCIALES_INVALIDAS, status=status.HTTP_401_UNAUTHORIZED)

        return Response({
            "status": "Login exitoso",
            "id": p.id,
            "nombreProfesional": p.nombreProfesional,
            "apellidoProfesional": p.apellidoProfesional,
            "especialidad": p.especialidad,
            "validacion": p.validacion,
            "avatar_icono": p.avatar_icono or '',
            "descripcion_trayectoria": p.descripcion_trayectoria or '',
            "enlace_agenda": p.enlace_agenda or '',
            "generoProfesional": p.generoProfesional or ''
        }, status=status.HTTP_200_OK)

class ReservaViewSet(viewsets.ModelViewSet):
    serializer_class = ReservaSerializer

    def get_queryset(self):
        queryset = Reserva.objects.all().order_by('-fecha')
        user_id = self.request.query_params.get('idUsuario')
        if user_id:
            queryset = queryset.filter(idUsuario=user_id)
        return queryset

    @action(detail=False, methods=['get'], url_path='por-usuario')
    def por_usuario(self, request):
        user_id = request.query_params.get('idUsuario')
        reservas = Reserva.objects.filter(idUsuario=user_id).order_by('-fecha')
        return Response(self.get_serializer(reservas, many=True).data)

    @action(detail=False, methods=['get'], url_path='por-profesional')
    def por_profesional(self, request):
        prof_id = request.query_params.get('idProfesional')
        reservas = Reserva.objects.filter(idProfesional=prof_id).order_by('-fecha')
        return Response(self.get_serializer(reservas, many=True).data)


class PublicacionViewSet(viewsets.ModelViewSet):
    serializer_class = PublicacionSerializer

    def get_queryset(self):
        queryset = Publicacion.objects.all()
        profesional_id = self.request.query_params.get('idProfesional')
        if profesional_id:
            queryset = queryset.filter(idProfesional=profesional_id)
        return queryset


class HistorialTestViewSet(viewsets.ModelViewSet):
    serializer_class = HistorialTestSerializer
    http_method_names = ['get', 'post', 'delete', 'head', 'options']

    def get_queryset(self):
        queryset = HistorialTest.objects.all()
        usuario_id = self.request.query_params.get('idUsuario')
        if usuario_id:
            queryset = queryset.filter(idUsuario=usuario_id)
        return queryset

    def perform_destroy(self, instance):
        usuario = instance.idUsuario
        instance.delete()
        ultimo = usuario.historial.last()
        usuario.nivel_riesgo = ultimo.nivel_carga_calculado if ultimo else None
        usuario.save(update_fields=['nivel_riesgo'])
