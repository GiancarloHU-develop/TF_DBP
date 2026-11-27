import { Component, OnInit, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CuestionarioService } from '../../core/services/cuestionario.service';
import { TestStateService } from '../../core/services/test-state.service';
import { PreguntaItemComponent } from './pregunta-item/pregunta-item.component';
import { FormularioRegistroComponent } from '../Registro/formulario-registro.component';
import { DiagnosticoModalComponent } from '../home/components/diganostico-modal.component/diagnostico-modal.component';

@Component({
  selector: 'app-cuestionario',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    PreguntaItemComponent,
    FormularioRegistroComponent,
    DiagnosticoModalComponent
  ],
  templateUrl: './cuestionario.component.html',
  styleUrls: ['./cuestionario.component.css']
})
export class CuestionarioComponent implements OnInit {
  private api   = inject(CuestionarioService);
  public  state = inject(TestStateService);

  @Output() usuarioRegistrado = new EventEmitter<any>();

  cargando:          boolean  = true;
  ramaSeleccionada:  string | null = null;
  preguntasFiltradas: any[]   = [];
  indiceLocal:        number   = 0;
  paso: 'seleccion' | 'cuestionario' | 'registro' | 'resultados' = 'seleccion';

  testBloqueadoHoy:  boolean = false;

  ngOnInit() {

    this.state.preguntas    = [];
    this.state.indiceActual = 0;
    this.state.puntajeTotal = 0;

    this.verificarRestriccionDiaria();

    this.api.obtenerPreguntas().subscribe({
      next: (data) => {
        this.state.setPreguntas(data);
        this.cargando = false;
      },
      error: () => {
        this.cargando = false;
        console.error('❌ Error al cargar preguntas desde Django');
      }
    });
  }

  verificarRestriccionDiaria() {
    const activeSession = localStorage.getItem('session_active');
    const uData = localStorage.getItem('usuario_mindstep');

    if (activeSession && uData) {
      const usuario = JSON.parse(uData);

      if (usuario?.historial && usuario.historial.length > 0) {
        const ultimoTest = usuario.historial[usuario.historial.length - 1];
        const fechaUltimoTest = new Date(ultimoTest.fecha_evaluacion);
        const hoy = new Date();

        if (fechaUltimoTest.toDateString() === hoy.toDateString()) {
          this.testBloqueadoHoy = true;
          this.paso = 'resultados';
        }
      }
    }
  }

  seleccionarRama(rama: string) {
    if (this.testBloqueadoHoy) return;

    this.ramaSeleccionada   = rama;
    this.preguntasFiltradas = this.state.preguntas.filter(p =>
      p.categoria.trim().toLowerCase() === rama.trim().toLowerCase()
    );
    this.indiceLocal = 0;
    this.paso        = 'cuestionario';
  }

  get preguntaActual() {
    return this.preguntasFiltradas[this.indiceLocal];
  }

  get progreso(): number {
    if (!this.preguntasFiltradas.length) return 0;
    return Math.round((this.indiceLocal / this.preguntasFiltradas.length) * 100);
  }

  manejarRespuesta(valor: number) {
    this.state.procesarRespuesta(valor);

    if (this.indiceLocal < this.preguntasFiltradas.length - 1) {
      this.indiceLocal++;
    } else {

      const activeSession = localStorage.getItem('session_active');
      const uData = localStorage.getItem('usuario_mindstep');

      if (activeSession && uData) {

        this.guardarResultadoAlumnoLogueado();
      } else {

        this.paso = 'registro';
      }
    }
  }

guardarResultadoAlumnoLogueado() {
    this.cargando = true;

    const uData = localStorage.getItem('usuario_mindstep');
    if (!uData) {
      this.cargando = false;
      alert('No se encontraron datos del usuario activo.');
      return;
    }

    const usuario = JSON.parse(uData);

    this.api.registrarIntento(usuario.id, this.state.puntajeTotal).subscribe({
      next: (intento) => {
        usuario.nivelCargaMental = intento.nivel_carga_calculado;
        usuario.puntaje = intento.puntuacion_total;
        usuario.historial = [...(usuario.historial || []), intento];
        localStorage.setItem('usuario_mindstep', JSON.stringify(usuario));
        this.cargando = false;
        this.testBloqueadoHoy = true;
        this.paso = 'resultados';
        this.usuarioRegistrado.emit(usuario);
      },
      error: (err) => {
        this.cargando = false;
        console.error('Error al guardar la evaluación:', err);
        alert('No pudimos guardar tu evaluación. Verifica que el servidor esté activo e inténtalo nuevamente.');
        this.paso = 'seleccion';
        this.ramaSeleccionada = null;
        this.state.puntajeTotal = 0;
        this.state.indiceActual = 0;
      }
    });
  }

  onRegistroFinalizado(datosUsuarioBackend: any) {
    const usuarioMindstep = {
      id:               datosUsuarioBackend.id,
      nombres:          datosUsuarioBackend.nombres,
      apellido:         datosUsuarioBackend.apellido,
      correo:           datosUsuarioBackend.correo,
      nivelCargaMental: datosUsuarioBackend.nivel_riesgo,
      puntaje:          datosUsuarioBackend.puntaje,
      historial:        datosUsuarioBackend.historial ?? []
    };

    localStorage.setItem('session_active', JSON.stringify({
      rol:     'usuario',
      id:      datosUsuarioBackend.id,
      nombres: datosUsuarioBackend.nombres
    }));
    localStorage.setItem('usuario_mindstep', JSON.stringify(usuarioMindstep));

    this.usuarioRegistrado.emit(usuarioMindstep);
    this.testBloqueadoHoy = true;
    this.paso = 'resultados';
  }
}
