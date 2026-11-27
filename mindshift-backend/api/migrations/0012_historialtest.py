
import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('api', '0011_publicacion'),
    ]

    operations = [
        migrations.CreateModel(
            name='HistorialTest',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('puntuacion_total', models.IntegerField(default=0)),
                ('nivel_carga_calculado', models.TextField()),
                ('distorsion_dominante', models.TextField(blank=True, null=True)),
                ('fecha_evaluacion', models.DateTimeField(auto_now_add=True)),
                ('idUsuario', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='historial', to='api.usuario')),
            ],
            options={
                'ordering': ['fecha_evaluacion', 'id'],
            },
        ),
    ]
