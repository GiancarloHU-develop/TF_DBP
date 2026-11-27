
import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('api', '0010_reserva_contacto_correo_reserva_contacto_whatsapp'),
    ]

    operations = [
        migrations.CreateModel(
            name='Publicacion',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('titulo', models.TextField()),
                ('categoria', models.TextField(default='General')),
                ('contenido', models.TextField()),
                ('fecha_publicacion', models.DateTimeField(auto_now_add=True)),
                ('idProfesional', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='publicaciones', to='api.profesional')),
            ],
            options={
                'ordering': ['-fecha_publicacion'],
            },
        ),
    ]
