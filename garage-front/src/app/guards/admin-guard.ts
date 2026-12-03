import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { Auth } from '../servicios/auth';

export const adminGuard: CanActivateFn = (route, state) => {

  const auth = inject(Auth);
  const router = inject(Router);

  if (auth.esAdmin()) {
    return true;
  }

  return router.createUrlTree(['/garage/publicaciones']);
};