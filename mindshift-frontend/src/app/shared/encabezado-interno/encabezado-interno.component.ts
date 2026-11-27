import { Component, Input } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-encabezado-interno',
  standalone: true,
  imports: [RouterModule],
  templateUrl: './encabezado-interno.component.html'
})
export class EncabezadoInternoComponent {
  @Input() titulo = '';
  @Input() subtitulo = '';
}
