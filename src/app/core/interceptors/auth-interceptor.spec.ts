import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import { environment } from '../../../environments/environment';
import { TokenService } from '../auth/token.service';
import { authInterceptor } from './auth-interceptor';

describe('authInterceptor', () => {
  const api = environment.apiUrl;
  let http: HttpClient;
  let backend: HttpTestingController;
  let tokens: TokenService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
    tokens = TestBed.inject(TokenService);
    tokens.set('test-token');
  });

  afterEach(() => backend.verify());

  it('adds the token to requests to our API', () => {
    http.get(`${api}/tasks/my`).subscribe();

    const req = backend.expectOne(`${api}/tasks/my`);
    expect(req.request.headers.get('Authorization')).toBe('Bearer test-token');
    req.flush([]);
  });

  it('never sends the token to other hosts', () => {
    http.get('https://fonts.googleapis.com/css2').subscribe();

    const req = backend.expectOne('https://fonts.googleapis.com/css2');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush('');
  });

  it('does not send the token to login and registration', () => {
    http.post(`${api}/auth/login`, {}).subscribe();

    const req = backend.expectOne(`${api}/auth/login`);
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush({});
  });

  it('logs out and goes to /login when a protected endpoint answers 401', () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);

    http.get(`${api}/users/me`).subscribe({ error: () => undefined });
    backend.expectOne(`${api}/users/me`).flush({}, { status: 401, statusText: 'Unauthorized' });

    expect(tokens.get()).toBeNull();
    expect(navigate).toHaveBeenCalledWith(['/login']);
  });
});
