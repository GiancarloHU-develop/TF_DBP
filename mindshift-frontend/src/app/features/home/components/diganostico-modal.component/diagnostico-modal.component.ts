import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-diagnostico-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './diagnostico-modal.component.html',
  styleUrls: ['./diagnostico-modal.component.css']
})
export class DiagnosticoModalComponent {

  @Input() usuario: any = null;
  @Output() cerrar = new EventEmitter<void>();

  get distorsionDetectada(): string {
    if (!this.usuario?.historial || this.usuario.historial.length === 0) {
      return 'neutro';
    }

    const ultimoTest = this.usuario.historial[this.usuario.historial.length - 1];

    const rawValue = ultimoTest?.distorsion_dominante ||
                     ultimoTest?.distorsion_predominante ||
                     'neutro';

    return rawValue.toString().toLowerCase().trim();
  }

  cerrarModal(): void {
    this.cerrar.emit();
  }

  agendarConsulta(): void {
    this.cerrar.emit();
    document.getElementById('dashboard-section')?.scrollIntoView({ behavior: 'smooth' });
  }
}
