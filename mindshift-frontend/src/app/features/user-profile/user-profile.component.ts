import { EncabezadoInternoComponent } from '../../shared/encabezado-interno/encabezado-interno.component';
import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { PerfilUsuario } from '../../core/models/perfil-usuario.models';
import { TestComponent } from './test/test.component';
import { ConsultaComponent } from './components/consulta.component';
import { ReservaService } from '../../core/services/reserva.service';
import { CuestionarioService } from '../../core/services/cuestionario.service';

@Component({
  selector: 'app-user-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, TestComponent, ConsultaComponent, EncabezadoInternoComponent],
  templateUrl: './user-profile.component.html',
  styleUrls: ['./user-profile.component.css']
})
export class UserProfileComponent implements OnInit {
  private router = inject(Router);
  private http   = inject(HttpClient);
  private reservaService = inject(ReservaService);
  private cuestionarioService = inject(CuestionarioService);

  misReservas = signal<any[]>([]);
  usuarioLogueado  = signal<PerfilUsuario | null>(null);
  mostrarTestPopup = signal<boolean>(false);
  mostrarCitaPopup = signal<boolean>(false);

  citaParaRevisar = signal<any | null>(null);
  testSeleccionado = signal<any | null>(null);

  formNombre   = '';
  formApellido = '';
  formTelefono = '';

ngOnInit() {
    this.cargarDatosUsuario();
    this.cargarMisReservas();
    this.sincronizarHistorial();
  }

  sincronizarHistorial() {
    const usuario = this.usuarioLogueado();
    if (!usuario?.id) return;
    this.cuestionarioService.obtenerHistorial(usuario.id).subscribe({
      next: (historial) => this.guardarHistorialLocal(historial),
      error: (err) => console.error('Error cargando el historial:', err)
    });
  }

  private guardarHistorialLocal(historial: any[]) {
    const usuario = this.usuarioLogueado();
    if (!usuario) return;
    const ultimo = historial[historial.length - 1];
    const actualizado = {
      ...usuario,
      historial,
      nivelCargaMental: ultimo?.nivel_carga_calculado ?? '',
      puntaje: ultimo?.puntuacion_total ?? 0
    };
    localStorage.setItem('usuario_mindstep', JSON.stringify(actualizado));
    this.usuarioLogueado.set(actualizado);
  }

  cargarMisReservas() {
    const sesionStr = localStorage.getItem('session_active');
    if (sesionStr) {
      const sesion = JSON.parse(sesionStr);
      if (sesion?.id) {
        this.reservaService.obtenerReservasPorUsuario(sesion.id).subscribe({
          next: (data: any[]) => this.misReservas.set(data),
          error: (err: any) => console.error("Error cargando reservas:", err)
        });
      }
    }
  }

  cargarDatosUsuario() {
    const activeSession = localStorage.getItem('session_active');
    const uData = localStorage.getItem('usuario_mindstep');

    if (activeSession && uData) {
      const datosCompletos = JSON.parse(uData);
      this.usuarioLogueado.set(datosCompletos);
      this.formNombre = datosCompletos.nombres || datosCompletos.nombreUsuario || '';
      this.formApellido = datosCompletos.apellido || datosCompletos.apellidoUsuario || '';
      this.formTelefono = datosCompletos.telefono || datosCompletos.telefonoUsuario || '';
    } else {
      this.router.navigate(['/']);
    }
  }

  abrirTest(intento: any) {
    if (intento) {
      this.testSeleccionado.set(intento);
    } else {
      this.testSeleccionado.set({ id: 1, puntuacion_total: 0, nivel_carga_calculado: 'SIN DATOS', fecha_evaluacion: 'N/A' });
    }
    this.mostrarTestPopup.set(true);
  }

  cerrarTest() {
    this.mostrarTestPopup.set(false);
    this.testSeleccionado.set(null);
  }

  abrirModalContacto(reserva: any) {
    this.citaParaRevisar.set(reserva);
  }

cerrarCita() {
  this.citaParaRevisar.set(null);
}

  eliminarIntentoTest(idTest: number | string, indice: number) {
    if (!idTest || !confirm('¿Eliminar este diagnóstico?')) return;
    this.cuestionarioService.eliminarIntento(Number(idTest)).subscribe({
      next: () => {
        const historial = [...(this.usuarioLogueado()?.historial ?? [])];
        historial.splice(indice, 1);
        this.guardarHistorialLocal(historial);
      },
      error: () => alert('No se pudo eliminar la evaluación. Inténtalo nuevamente.')
    });
  }

  actualizarInformacionPerfil() {
    const usuario = this.usuarioLogueado();
    if (!usuario) return;
    const actualizado = { ...usuario, nombres: this.formNombre, apellido: this.formApellido, telefono: this.formTelefono };
    localStorage.setItem('usuario_mindstep', JSON.stringify(actualizado));
    this.usuarioLogueado.set(actualizado);
    alert('Perfil actualizado correctamente.');
  }

}
