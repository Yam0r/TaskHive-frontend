import { TestBed } from '@angular/core/testing';

import { TokenService } from './token.service';

/** Builds an unsigned JWT-shaped string with the given payload (the signature is never checked client-side). */
function fakeJwt(payload: object): string {
  const encode = (value: object) => btoa(JSON.stringify(value)).replace(/=+$/, '');
  return `${encode({ alg: 'HS512' })}.${encode(payload)}.signature`;
}

const nowInSeconds = () => Math.floor(Date.now() / 1000);

describe('TokenService', () => {
  let service: TokenService;

  beforeEach(() => {
    localStorage.clear();
    service = TestBed.inject(TokenService);
  });

  it('is not logged in without a token', () => {
    expect(service.isLoggedIn()).toBe(false);
  });

  it('is logged in with a token that has not expired', () => {
    service.set(fakeJwt({ sub: 'alice@gmail.com', exp: nowInSeconds() + 3600 }));

    expect(service.isLoggedIn()).toBe(true);
  });

  it('clears an expired token', () => {
    service.set(fakeJwt({ sub: 'alice@gmail.com', exp: nowInSeconds() - 1 }));

    expect(service.isLoggedIn()).toBe(false);
    expect(service.get()).toBeNull();
  });

  it('clears a malformed token', () => {
    service.set('not-a-jwt');

    expect(service.isLoggedIn()).toBe(false);
    expect(service.get()).toBeNull();
  });
    it('notifies when another tab changes the token', () => {
    const onChange = vi.fn();
    const stop = service.watchOtherTabs(onChange);

    window.dispatchEvent(new StorageEvent('storage', { key: 'token' }));
    window.dispatchEvent(new StorageEvent('storage', { key: null }));

    expect(onChange).toHaveBeenCalledTimes(2);
    stop();
  });

  it('ignores changes of other keys and stops after unsubscribe', () => {
    const onChange = vi.fn();
    const stop = service.watchOtherTabs(onChange);

    window.dispatchEvent(new StorageEvent('storage', { key: 'lang' }));
    stop();
    window.dispatchEvent(new StorageEvent('storage', { key: 'token' }));

    expect(onChange).not.toHaveBeenCalled();
  });
});
