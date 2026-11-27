import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { EspecialistaService } from '../especialista/registro-especialista/especialista.service';

@Component({
  selector: 'app-buscador-expertos',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './buscador-expertos.component.html',
  styleUrl: './buscador-expertos.component.css'
})
export class BuscadorExpertosComponent implements OnInit {
  private especialistaService = inject(EspecialistaService);

  especialistas = signal<any[]>([]);
  cargando = signal<boolean>(true);
  error = signal<boolean>(false);
  texto = signal<string>('');
  especialidad = signal<string>('');

  especialidades = computed(() => {
    const todas = this.especialistas().map(e => e.especialidad).filter(Boolean);
    return Array.from(new Set(todas)).sort();
  });

  filtrados = computed(() => {
    const termino = this.texto().trim().toLowerCase();
    const filtro = this.especialidad();
    return this.especialistas().filter(e => {
      const nombre = `${e.nombreProfesional} ${e.apellidoProfesional}`.toLowerCase();
      const coincideTexto = !termino || nombre.includes(termino) || (e.especialidad || '').toLowerCase().includes(termino);
      const coincideEspecialidad = !filtro || e.especialidad === filtro;
      return coincideTexto && coincideEspecialidad;
    });
  });

  ngOnInit() {
    this.especialistaService.obtenerEspecialistas().subscribe({
      next: data => {
        this.especialistas.set(data);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set(true);
        this.cargando.set(false);
      }
    });
  }

  limpiarFiltros() {
    this.texto.set('');
    this.especialidad.set('');
  }
}
