from django.test import TestCase
from rest_framework.test import APIClient
from .credenciales import esta_cifrada
from .models import Usuario, Profesional, HistorialTest

class AutenticacionTests(TestCase):
    def setUp(self):
        self.client = APIClient()

    def test_registro_guarda_clave_cifrada_y_permite_login(self):
        respuesta = self.client.post('/api/usuarios/registro/', {
            'nombre': 'Ana', 'apellido': 'Lopez', 'email': 'ana@correo.com',
            'telefono': '999', 'password': 'secreta123', 'puntaje': 20,
        }, format='json')
        self.assertEqual(respuesta.status_code, 201)
        self.assertEqual(respuesta.data['nivel_riesgo'], 'MODERADO')
        self.assertTrue(esta_cifrada(Usuario.objects.get().clave))

        login = self.client.post('/api/usuarios/login/', {
            'username': 'ana@correo.com', 'password': 'secreta123',
        }, format='json')
        self.assertEqual(login.status_code, 200)

    def test_login_rechaza_clave_incorrecta(self):
        Usuario.objects.create(
            nombreUsuario='Ana', apellidoUsuario='Lopez', telefonoUsuario='1',
            correoUsuario='ana@correo.com', clave='secreta123',
        )
        login = self.client.post('/api/usuarios/login/', {
            'username': 'ana@correo.com', 'password': 'otra',
        }, format='json')
        self.assertEqual(login.status_code, 401)

    def test_clave_antigua_en_texto_plano_se_migra_al_ingresar(self):
        usuario = Usuario.objects.create(
            nombreUsuario='Ana', apellidoUsuario='Lopez', telefonoUsuario='1',
            correoUsuario='ana@correo.com', clave='secreta123',
        )
        login = self.client.post('/api/usuarios/login/', {
            'username': 'ana@correo.com', 'password': 'secreta123',
        }, format='json')
        self.assertEqual(login.status_code, 200)
        usuario.refresh_from_db()
        self.assertTrue(esta_cifrada(usuario.clave))


class PublicacionesTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.profesional = Profesional.objects.create(
            nombreProfesional='Luis', apellidoProfesional='Diaz', telefonoProfesional='1',
            correoProfesional='luis@correo.com', clave='x', especialidad='Psicologia', universidad='USIL',
        )

    def test_crear_publicacion_y_verla_en_el_perfil(self):
        respuesta = self.client.post('/api/publicaciones/', {
            'idProfesional': self.profesional.id, 'titulo': 'Manejo del estres', 'contenido': 'Pautas basicas',
        }, format='json')
        self.assertEqual(respuesta.status_code, 201)

        perfil = self.client.get(f'/api/profesionales/{self.profesional.id}/')
        self.assertEqual(len(perfil.data['publicaciones']), 1)
        self.assertEqual(perfil.data['publicaciones'][0]['titulo'], 'Manejo del estres')

    def test_filtrar_publicaciones_por_profesional(self):
        otro = Profesional.objects.create(
            nombreProfesional='Ana', apellidoProfesional='Paz', telefonoProfesional='2',
            correoProfesional='ana@correo.com', clave='x', especialidad='Psiquiatria', universidad='USIL',
        )
        for prof in (self.profesional, otro):
            self.client.post('/api/publicaciones/', {
                'idProfesional': prof.id, 'titulo': 't', 'contenido': 'c',
            }, format='json')
        lista = self.client.get(f'/api/publicaciones/?idProfesional={self.profesional.id}')
        self.assertEqual(len(lista.data), 1)


class HistorialTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.usuario = Usuario.objects.create(
            nombreUsuario='Ana', apellidoUsuario='Lopez', telefonoUsuario='1',
            correoUsuario='ana@correo.com', clave='x',
        )

    def test_registro_crea_primer_intento_en_el_historial(self):
        respuesta = self.client.post('/api/usuarios/registro/', {
            'nombre': 'Luis', 'apellido': 'Paz', 'email': 'luis@correo.com',
            'telefono': '9', 'password': 'secreta123', 'puntaje': 35,
        }, format='json')
        self.assertEqual(respuesta.data['nivel_riesgo'], 'CRITICO')
        self.assertEqual(len(respuesta.data['historial']), 1)

    def test_crear_intento_actualiza_el_nivel_del_usuario(self):
        respuesta = self.client.post('/api/historial-tests/', {
            'idUsuario': self.usuario.id, 'puntuacion_total': 20,
        }, format='json')
        self.assertEqual(respuesta.status_code, 201)
        self.assertEqual(respuesta.data['nivel_carga_calculado'], 'MODERADO')
        self.usuario.refresh_from_db()
        self.assertEqual(self.usuario.nivel_riesgo, 'MODERADO')

    def test_eliminar_intento_recalcula_el_nivel(self):
        HistorialTest.objects.create(idUsuario=self.usuario, puntuacion_total=5, nivel_carga_calculado='BAJO')
        ultimo = HistorialTest.objects.create(idUsuario=self.usuario, puntuacion_total=40, nivel_carga_calculado='CRITICO')
        respuesta = self.client.delete(f'/api/historial-tests/{ultimo.id}/')
        self.assertEqual(respuesta.status_code, 204)
        self.usuario.refresh_from_db()
        self.assertEqual(self.usuario.nivel_riesgo, 'BAJO')

    def test_login_devuelve_el_historial(self):
        self.client.post('/api/usuarios/registro/', {
            'nombre': 'Eva', 'apellido': 'Ruiz', 'email': 'eva@correo.com',
            'telefono': '9', 'password': 'secreta123', 'puntaje': 3,
        }, format='json')
        login = self.client.post('/api/usuarios/login/', {
            'username': 'eva@correo.com', 'password': 'secreta123',
        }, format='json')
        self.assertEqual(len(login.data['historial']), 1)
