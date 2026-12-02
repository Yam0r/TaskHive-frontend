import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, UrlTree } from '@angular/router';

import { TokenService } from '../auth/token.service';
import { authGuard, guestGuard } from './auth-guard';

describe('auth guards', () => {
  let loggedIn: boolean;

  beforeEach(() => {
    loggedIn = false;
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: TokenService, useValue: { isLoggedIn: () => loggedIn } }],
    });
  });

  const run = (guard: typeof authGuard) =>
    TestBed.runInInjectionContext(() => guard({} as never, {} as never));

  const urlOf = (result: unknown) => TestBed.inject(Router).serializeUrl(result as UrlTree);

  it('authGuard sends an anonymous user to /login', () => {
    expect(urlOf(run(authGuard))).toBe('/login');
  });

  it('authGuard lets a logged-in user through', () => {
    loggedIn = true;
    expect(run(authGuard)).toBe(true);
  });

  it('guestGuard sends a logged-in user to /dashboard', () => {
    loggedIn = true;
    expect(urlOf(run(guestGuard))).toBe('/dashboard');
  });

  it('guestGuard lets an anonymous user see the login page', () => {
    expect(run(guestGuard)).toBe(true);
  });
});
