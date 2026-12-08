import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { authInterceptor } from './auth.interceptor';
import { AuthService } from './auth.service';

describe('authInterceptor', () => {
  function setup() {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    return {
      http: TestBed.inject(HttpClient),
      backend: TestBed.inject(HttpTestingController),
      auth: TestBed.inject(AuthService),
    };
  }

  it('attaches the bearer token to protected requests', () => {
    const { http, backend, auth } = setup();
    auth.login('demo', 'secret').subscribe();
    backend
      .expectOne('/api/auth/login')
      .flush({ accessToken: 'abc', tokenType: 'Bearer', expiresIn: 60 });

    http.get('/api/accounts').subscribe();
    const request = backend.expectOne('/api/accounts');
    expect(request.request.headers.get('Authorization')).toBe('Bearer abc');
    request.flush([]);
  });

  it('refreshes once and retries after a 401', () => {
    const { http, backend } = setup();
    let result: unknown;
    http.get('/api/accounts').subscribe((value) => (result = value));

    backend.expectOne('/api/accounts').flush(null, { status: 401, statusText: 'Unauthorized' });
    backend
      .expectOne('/api/auth/refresh')
      .flush({ accessToken: 'fresh', tokenType: 'Bearer', expiresIn: 60 });

    const retry = backend.expectOne('/api/accounts');
    expect(retry.request.headers.get('Authorization')).toBe('Bearer fresh');
    retry.flush([{ id: '1' }]);
    expect(result).toEqual([{ id: '1' }]);
  });
});
