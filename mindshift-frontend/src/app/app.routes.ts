import { Routes } from '@angular/router';

export const routes: Routes = [

  {
    path: '',
    loadComponent: () => import('./features/home/home.component').then(m => m.HomeComponent)
  },

  {
    path: 'cuestionario',
    loadComponent: () => import('./features/cuestionario/cuestionario.component').then(m => m.CuestionarioComponent)
  },

  {
    path: 'user-profile',
    loadComponent: () => import('./features/user-profile/user-profile.component').then(m => m.UserProfileComponent)
  },

  {
    path: 'buscar-especialista',
    loadComponent: () => import('./features/buscador-expertos/buscador-expertos.component').then(m => m.BuscadorExpertosComponent)
  },

  {
    path: 'registro-especialista',
    loadComponent: () => import('./features/especialista/registro-especialista/registro-especialista.component').then(m => m.RegistroEspecialistaComponent)
  },

  {
    path: 'perfil-especialista/:id',
    loadComponent: () => import('./features/especialista/perfil.especialista/perfil-especialista.component').then(m => m.PerfilEspecialistaComponent)
  },

  {
    path: 'dashboard-especialista',
    loadComponent: () => import('./features/especialista/panel.especialista/panel-especialista.component').then(m => m.PanelEspecialistaComponent)
  },

  {
    path: '**',
    redirectTo: ''
  }
];
