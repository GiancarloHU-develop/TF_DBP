from django.db import models

class Escenario(models.Model):
    categoria = models.TextField()
    enunciado = models.TextField()
    orden = models.IntegerField(default=1)

    def __str__(self):
        return f"{self.orden}. {self.categoria}"

class Opciones(models.Model):
    idEscenario = models.ForeignKey(Escenario, on_delete=models.CASCADE, related_name='opciones')
    contenido = models.TextField()
    valor_puntos = models.IntegerField(default=0)

    def __str__(self):
        return f"{self.contenido} ({self.valor_puntos} pts)"

class Usuario(models.Model):
    nombreUsuario = models.TextField()
    apellidoUsuario = models.TextField()
    telefonoUsuario = models.TextField()
    correoUsuario = models.TextField()
    clave = models.TextField()
    nivel_riesgo = models.TextField(null=True, blank=True)
    generoUsuario = models.TextField(null=True, blank=True)

    def __str__(self):
        return f"{self.nombreUsuario} {self.apellidoUsuario}"

class HistorialTest(models.Model):
    idUsuario = models.ForeignKey(Usuario, on_delete=models.CASCADE, related_name='historial')
    puntuacion_total = models.IntegerField(default=0)
    nivel_carga_calculado = models.TextField()
    distorsion_dominante = models.TextField(null=True, blank=True)
    fecha_evaluacion = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['fecha_evaluacion', 'id']

    def __str__(self):
        return f"{self.idUsuario} - {self.nivel_carga_calculado} ({self.puntuacion_total})"


class Profesional(models.Model):
    nombreProfesional = models.TextField()
    apellidoProfesional = models.TextField()
    telefonoProfesional = models.TextField()
    correoProfesional = models.TextField()
    clave = models.TextField()
    especialidad = models.TextField()
    validacion = models.IntegerField(default=0)
    universidad = models.TextField()
    avatar_icono = models.TextField(null=True, blank=True)
    descripcion_trayectoria = models.TextField(null=True, blank=True)
    enlace_agenda = models.TextField(null=True, blank=True)
    generoProfesional = models.TextField(null=True, blank=True)

    def __str__(self):
        return f"Dr(a). {self.nombreProfesional} {self.apellidoProfesional}"

class Publicacion(models.Model):
    idProfesional = models.ForeignKey(Profesional, on_delete=models.CASCADE, related_name='publicaciones')
    titulo = models.TextField()
    categoria = models.TextField(default='General')
    contenido = models.TextField()
    fecha_publicacion = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-fecha_publicacion']

    def __str__(self):
        return self.titulo


class Reserva(models.Model):
    idUsuario = models.ForeignKey(Usuario, on_delete=models.CASCADE)
    idProfesional = models.ForeignKey(Profesional, on_delete=models.CASCADE)
    estado = models.TextField(default='Pendiente')
    fecha = models.DateTimeField()
    motivo = models.TextField(default='Sin motivo especificado')
    contacto_correo = models.TextField(null=True, blank=True)
    contacto_whatsapp = models.TextField(null=True, blank=True)

    def __str__(self):
        return f"Cita {self.idUsuario} con {self.idProfesional}"
