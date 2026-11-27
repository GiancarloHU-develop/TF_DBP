from rest_framework import serializers
from .models import Escenario, Opciones, Usuario, Profesional, Reserva, Publicacion, HistorialTest
from .credenciales import cifrar
from .niveles import calcular_nivel

class OpcionesSerializer(serializers.ModelSerializer):
    class Meta:
        model = Opciones
        fields = ['id', 'idEscenario', 'contenido', 'valor_puntos']

class EscenarioSerializer(serializers.ModelSerializer):
    opciones = OpcionesSerializer(many=True, read_only=True)

    class Meta:
        model = Escenario
        fields = ['id', 'categoria', 'enunciado', 'orden', 'opciones']

class HistorialTestSerializer(serializers.ModelSerializer):
    class Meta:
        model = HistorialTest
        fields = [
            'id', 'idUsuario', 'puntuacion_total', 'nivel_carga_calculado',
            'distorsion_dominante', 'fecha_evaluacion'
        ]
        read_only_fields = ['nivel_carga_calculado', 'fecha_evaluacion']

    def create(self, validated_data):
        validated_data['nivel_carga_calculado'] = calcular_nivel(validated_data.get('puntuacion_total', 0))
        intento = super().create(validated_data)
        usuario = intento.idUsuario
        usuario.nivel_riesgo = intento.nivel_carga_calculado
        usuario.save(update_fields=['nivel_riesgo'])
        return intento


class UsuarioSerializer(serializers.ModelSerializer):
    class Meta:
        model = Usuario
        fields = [
            'id', 'nombreUsuario', 'apellidoUsuario', 'telefonoUsuario',
            'correoUsuario', 'clave', 'nivel_riesgo', 'generoUsuario'
        ]
        extra_kwargs = {'clave': {'write_only': True, 'required': False}}

    def create(self, validated_data):
        if validated_data.get('clave'):
            validated_data['clave'] = cifrar(validated_data['clave'])
        return super().create(validated_data)

    def update(self, instance, validated_data):
        if validated_data.get('clave'):
            validated_data['clave'] = cifrar(validated_data['clave'])
        else:
            validated_data.pop('clave', None)
        return super().update(instance, validated_data)

class PublicacionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Publicacion
        fields = ['id', 'idProfesional', 'titulo', 'categoria', 'contenido', 'fecha_publicacion']
        read_only_fields = ['fecha_publicacion']


class ProfesionalSerializer(serializers.ModelSerializer):
    publicaciones = PublicacionSerializer(many=True, read_only=True)

    class Meta:
        model = Profesional
        fields = [
            'id', 'nombreProfesional', 'apellidoProfesional', 'telefonoProfesional',
            'correoProfesional', 'clave', 'especialidad', 'validacion', 'universidad',
            'avatar_icono', 'descripcion_trayectoria', 'enlace_agenda', 'generoProfesional',
            'publicaciones'
        ]
        extra_kwargs = {'clave': {'write_only': True, 'required': False}}

    def create(self, validated_data):
        if validated_data.get('clave'):
            validated_data['clave'] = cifrar(validated_data['clave'])
        return super().create(validated_data)

    def update(self, instance, validated_data):
        if validated_data.get('clave'):
            validated_data['clave'] = cifrar(validated_data['clave'])
        else:
            validated_data.pop('clave', None)
        return super().update(instance, validated_data)

class ReservaSerializer(serializers.ModelSerializer):
    alumno_nombre = serializers.SerializerMethodField()
    alumno_correo = serializers.SerializerMethodField()
    nivel_riesgo = serializers.SerializerMethodField()
    medico_nombre = serializers.SerializerMethodField()
    medico_contacto = serializers.SerializerMethodField()

    contacto_correo = serializers.EmailField(write_only=True, required=False)
    contacto_whatsapp = serializers.URLField(write_only=True, required=False)

    class Meta:
        model = Reserva
        fields = [
            'id', 'idUsuario', 'idProfesional', 'estado', 'fecha', 'motivo',
            'contacto_correo', 'contacto_whatsapp',
            'alumno_nombre', 'alumno_correo', 'nivel_riesgo',
            'medico_nombre', 'medico_contacto'
        ]
        extra_kwargs = {
            'idUsuario': {'required': False},
            'idProfesional': {'required': False},
            'fecha': {'required': False},
            'motivo': {'required': False},
            'estado': {'required': False}
        }

    def get_alumno_nombre(self, obj):
        if not obj.idUsuario:
            return "Usuario no encontrado"
        return f"{obj.idUsuario.nombreUsuario} {obj.idUsuario.apellidoUsuario}"

    def get_medico_nombre(self, obj):
        if not obj.idProfesional:
            return "Profesional no asignado"
        return f"Dr(a). {obj.idProfesional.nombreProfesional} {obj.idProfesional.apellidoProfesional}"

    def get_alumno_correo(self, obj):
        if obj.estado == 'Aceptado' and obj.idUsuario:
            return obj.idUsuario.correoUsuario
        return "Oculto"

    def get_nivel_riesgo(self, obj):
        if obj.estado == 'Aceptado' and obj.idUsuario:
            return obj.idUsuario.nivel_riesgo
        return "Bloqueado"

    def get_medico_contacto(self, obj):
        if obj.estado == 'Aceptado' and obj.idProfesional:
            return {
                "telefono": obj.idProfesional.telefonoProfesional,
                "correo": obj.contacto_correo or obj.idProfesional.correoProfesional,
                "enlace": obj.contacto_whatsapp or obj.idProfesional.enlace_agenda
            }
        return {"mensaje": "Privado"}

    def create(self, validated_data):
        return Reserva.objects.create(**validated_data)

    def update(self, instance, validated_data):
        instance.estado = validated_data.get('estado', instance.estado)
        instance.motivo = validated_data.get('motivo', instance.motivo)
        if 'contacto_correo' in validated_data:
            instance.contacto_correo = validated_data['contacto_correo']
        if 'contacto_whatsapp' in validated_data:
            instance.contacto_whatsapp = validated_data['contacto_whatsapp']
        instance.save()
        return instance
