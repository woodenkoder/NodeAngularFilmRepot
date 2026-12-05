import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

/** Only let logged-in users in; the others go to the login page. */
export const authGuard: CanActivateFn = () => {
  return inject(AuthService).loggedIn() ? true : inject(Router).parseUrl('/login');
};

/**
 * Only let admins in. The API checks the role again on every admin request:
 * this guard only hides pages that would not work.
 */
export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  if (!auth.loggedIn()) {
    return inject(Router).parseUrl('/login');
  }
  return auth.isAdmin() ? true : inject(Router).parseUrl('/film');
};
