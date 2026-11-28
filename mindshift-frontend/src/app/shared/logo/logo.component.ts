import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-logo',
  standalone: true,
  template: `
    <span class="inline-flex items-center gap-3">
      <svg [attr.width]="tamano" [attr.height]="tamano" viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <circle cx="24" cy="24" r="23" [attr.fill]="claro ? '#ffffff' : '#13315c'"/>
        <circle cx="24" cy="24" r="19.5" [attr.stroke]="claro ? '#13315c' : '#ffffff'" stroke-opacity="0.35" stroke-width="0.8"/>
        <path d="M21 12h6v9h9v6h-9v9h-6v-9h-9v-6h9z" [attr.fill]="claro ? '#13315c' : '#ffffff'"/>
        <path d="M13 36c4-5 8-5 11-2s7 3 11-2" stroke="#2bb3b1" stroke-width="2" stroke-linecap="round"/>
      </svg>
      @if (mostrarTexto) {
        <span class="leading-none">
          <span class="block font-serif text-2xl font-semibold tracking-tight" [class]="claro ? 'text-white' : 'text-brand-900'">Mindshift</span>
          <span class="mt-1 block text-[0.62rem] font-medium uppercase tracking-[0.22em]" [class]="claro ? 'text-brand-200' : 'text-slate-500'">Centro de bienestar mental</span>
        </span>
      }
    </span>
  `
})
export class LogoComponent {
  @Input() claro = false;
  @Input() mostrarTexto = true;
  @Input() tamano = 44;
}
