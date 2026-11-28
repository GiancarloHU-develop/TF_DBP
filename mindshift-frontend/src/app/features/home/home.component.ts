import { environment } from '../../../environments/environment';
import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { PerfilUsuario } from '../../core/models/perfil-usuario.models';
import { EspecialistaService } from '../especialista/registro-especialista/especialista.service';
import { LogoComponent } from '../../shared/logo/logo.component';

import { CuestionarioComponent } from '../cuestionario/cuestionario.component';
import { AppSugerenciaComponent } from './components/sugerencia/sugerencia.component';
import { AppPanelComponent } from './components/panel/panel.component';
import { DiagnosticoModalComponent } from './components/diganostico-modal.component/diagnostico-modal.component';
import { LoginComponent } from '../login/login.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    LogoComponent,
    CommonModule,
    RouterModule,
    CuestionarioComponent,
    AppSugerenciaComponent,
    AppPanelComponent,
    DiagnosticoModalComponent,
    LoginComponent
  ],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit {
  private especialistaService = inject(EspecialistaService);
  private router               = inject(Router);
  private http                 = inject(HttpClient);

  anioActual = new Date().getFullYear();
  menuAbierto = signal<boolean>(false);
  servicios = [
    { titulo: 'Ansiedad social', texto: 'Apoyo para el nerviosismo, la exposición social y el estrés en entornos grupales.', icono: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z' },
    { titulo: 'TDAH y burnout', texto: 'Estrategias para la concentración, el agotamiento crónico y la sobrecarga académica.', icono: 'M13 10V3L4 14h7v7l9-11h-7z' },
    { titulo: 'Depresión y apatía', texto: 'Acompañamiento para recuperar la motivación, el ánimo y la energía del día a día.', icono: 'M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z' },
    { titulo: 'Autoestima', texto: 'Trabajo sobre la autocrítica, el perfeccionismo y el miedo al error.', icono: 'M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z' },
    { titulo: 'Orientación académica', texto: 'Herramientas para organizar tu tiempo y afrontar mejor las exigencias de la carrera.', icono: 'M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z' },
    { titulo: 'Terapia individual', texto: 'Sesiones personalizadas con especialistas verificados, según tu nivel de carga mental.', icono: 'M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z' }
  ];
  contacto = {
    horario: 'Lun - Vie 08:00 - 20:00',
    telefono: '+51 000 000 000',
    correo: 'contacto@mindshift.pe'
  };
  estadoFlujo       = signal<'QUIZ' | 'AUTH' | 'RESULTADOS'>('QUIZ');
  modoReevaluacion   = signal<boolean>(false);
  mostrarModal       = signal<boolean>(false);
  mostrarModalLogin  = signal<boolean>(false);
  perfilReciente     = signal<PerfilUsuario | null>(null);
  usuarioLogueado    = signal<any | null>(null);
  listaEspecialistas = signal<any[]>([]);

  ngOnInit() {
    this.verificarSesion();
    this.cargarStaffMedico();
  }

  cargarStaffMedico() {
    this.especialistaService.obtenerEspecialistas().subscribe({
      next:  (data) => this.listaEspecialistas.set(data),
      error: (err)  => console.error('Error al traer médicos:', err)
    });
  }

  verificarSesion() {
    const active    = localStorage.getItem('session_active');
    const datosTest = localStorage.getItem('usuario_mindstep');

    if (active) {
      this.usuarioLogueado.set(JSON.parse(active));
    }

    if (datosTest && this.usuarioLogueado()?.rol === 'usuario') {
      this.perfilReciente.set(JSON.parse(datosTest));
    }
  }

  onUsuarioActualizado(perfil: any) {
    const perfilNormalizado: PerfilUsuario = {
      id:               perfil.id,
      nombres:          perfil.nombres,
      apellido:         perfil.apellido        ?? '',
      correo:           perfil.correo          ?? '',
      telefono:         perfil.telefono        ?? '',
      nivelCargaMental: perfil.nivelCargaMental ?? perfil.nivel_riesgo ?? '',
      puntaje:          perfil.puntaje         ?? 0,
      historial:        perfil.historial       ?? []
    };

    localStorage.setItem('usuario_mindstep', JSON.stringify(perfilNormalizado));

    const sesion = {
      rol:     'usuario',
      id:      perfilNormalizado.id,
      nombres: perfilNormalizado.nombres
    };
    localStorage.setItem('session_active', JSON.stringify(sesion));

    this.usuarioLogueado.set(sesion);
    this.perfilReciente.set(perfilNormalizado);
    this.modoReevaluacion.set(false);

    const urlPatch     = `${environment.apiUrl}/usuarios/${perfilNormalizado.id}/`;
    const payloadPatch = { nivel_riesgo: perfilNormalizado.nivelCargaMental };

    this.http.patch<any>(urlPatch, payloadPatch).subscribe({
      next:  ()    => this.mostrarModal.set(true),
      error: (err) => {
        console.error('Error sync Django:', err);
        this.mostrarModal.set(true);
      }
    });
  }

  abrirLogin()             { this.mostrarModalLogin.set(true);  }
  cerrarLogin()            { this.mostrarModalLogin.set(false); }
  activarReevaluacion()    { this.modoReevaluacion.set(true);   }
  cancelarReevaluacion()   { this.modoReevaluacion.set(false);  }
  cerrPopupDiagnostico() { this.mostrarModal.set(false);      }

  cerrarSesionDesdeNavbar() {
    this.usuarioLogueado.set(null);
    this.perfilReciente.set(null);
    localStorage.clear();
    this.router.navigate(['/']).then(() => window.location.reload());
  }
}
