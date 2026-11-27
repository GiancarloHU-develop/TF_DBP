import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const authGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);

  const tieneSesion = localStorage.getItem('usuario_mindstep');

  if (tieneSesion) {
    return true;
  }

  router.navigate(['/']);
  return false;
};
