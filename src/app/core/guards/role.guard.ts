import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { Role } from '../../shared/models/auth.models';

export const roleGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const allowed = (route.data?.['roles'] as Role[]) || [];
  const me = auth.me();

  if (!me) {
    router.navigate(['/auth/login']);
    return false;
  }

  if (allowed.length === 0) return true;
  if (allowed.includes(me.role)) return true;

  router.navigate(['/unauthorized']);
  return false;
};
