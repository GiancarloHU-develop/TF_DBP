import { Component, Input } from '@angular/core';
import { RouterModule } from '@angular/router';
import { LogoComponent } from '../logo/logo.component';

@Component({
  selector: 'app-encabezado-interno',
  standalone: true,
  imports: [RouterModule, LogoComponent],
  templateUrl: './encabezado-interno.component.html'
})
export class EncabezadoInternoComponent {
  @Input() titulo = '';
  @Input() subtitulo = '';
}
