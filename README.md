# Mindshift

Plataforma web de bienestar mental para estudiantes. Incluye una evaluación situacional para medir la carga mental, un buscador de especialistas y un sistema de reservas de citas.

## Estructura

- `mindshift-frontend`: aplicación Angular 17 con Tailwind CSS.
- `mindshift-backend`: API REST con Django y Django REST Framework.

## Requisitos

- Node.js 18 o superior
- Python 3.10 o superior

## Backend

```bash
cd mindshift-backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
python manage.py migrate
python importar_datos.py
python importar_opciones.py
python manage.py runserver
```

La API queda disponible en `http://localhost:8000/api/`.

## Frontend

```bash
cd mindshift-frontend
npm install
npm start
```

La aplicación queda disponible en `http://localhost:4200`.

## Variables de entorno

El backend lee su configuración desde `mindshift-backend/.env`. Usa `.env.example` como plantilla.
