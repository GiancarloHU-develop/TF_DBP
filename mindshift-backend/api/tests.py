from django.test import TestCase
from rest_framework.test import APIClient
from .credenciales import esta_cifrada
from .models import Usuario


class AutenticacionTests(TestCase):
    def setUp(self):
        self.client = APIClient()

    def test_registro_guarda_clave_cifrada_y_permite_login(self):
        respuesta = self.client.post('/api/usuarios/registro/', {
            'nombre': 'Ana', 'apellido': 'Lopez', 'email': 'ana@correo.com',
            'telefono': '999', 'password': 'secreta123', 'puntaje': 12,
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
