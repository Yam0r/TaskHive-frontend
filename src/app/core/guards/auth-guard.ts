import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { TokenService } from '../auth/token.service';
import { TaskStore } from '../tasks/task-store.service';

/** Protected pages: only for users with a valid (not expired) token. */
export const authGuard: CanActivateFn = () => {
  const tokenService = inject(TokenService);
  const router = inject(Router);

  return tokenService.isLoggedIn() ? true : router.createUrlTree(['/login']);
};

/** Login page: a logged-in user is sent straight to the dashboard. */
export const guestGuard: CanActivateFn = () => {
  const tokenService = inject(TokenService);
  const router = inject(Router);

  return tokenService.isLoggedIn() ? router.createUrlTree(['/dashboard']) : true;
};

/**
 * Admin pages. Only hides the page from non-admins: every admin request is
 * still checked by the backend (@PreAuthorize), so this is not the security boundary.
 */
export const adminGuard: CanActivateFn = async () => {
  const store = inject(TaskStore);
  const router = inject(Router);

  if (!store.me()) {
    await store.load();
  }
  return store.isAdmin() ? true : router.createUrlTree(['/dashboard']);
};
