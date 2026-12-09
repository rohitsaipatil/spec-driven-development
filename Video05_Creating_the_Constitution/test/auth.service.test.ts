import { afterEach, describe, expect, it } from 'vitest';
import { AuthService } from '../src/auth/auth.service';

describe('AuthService', () => {
  const originalPassword = process.env.STAFF_PASSWORD;
  const originalSecret = process.env.SESSION_SECRET;

  afterEach(() => {
    restoreEnvironment('STAFF_PASSWORD', originalPassword);
    restoreEnvironment('SESSION_SECRET', originalSecret);
  });

  it('compares the configured staff password without exposing it in the session', () => {
    process.env.STAFF_PASSWORD = 'a-long-local-staff-password';
    process.env.SESSION_SECRET = 'test-secret-with-more-than-thirty-two-bytes';
    const auth = new AuthService();

    expect(auth.verifyPassword('a-long-local-staff-password')).toBe(true);
    expect(auth.verifyPassword('incorrect-password')).toBe(false);
    expect(auth.createSession().token).not.toContain('a-long-local-staff-password');
  });

  it('accepts a valid signed session and matching CSRF token', () => {
    process.env.STAFF_PASSWORD = 'a-long-local-staff-password';
    process.env.SESSION_SECRET = 'test-secret-with-more-than-thirty-two-bytes';
    const auth = new AuthService();
    const created = auth.createSession();
    const session = auth.readSession(`agentclinic_session=${created.token}`);

    expect(session?.csrfToken).toBe(created.csrfToken);
    expect(auth.verifyCsrf(session, created.csrfToken)).toBe(true);
    expect(auth.verifyCsrf(session, 'wrong-token')).toBe(false);
  });

  it('requires the pre-authentication CSRF cookie to match the login form', () => {
    process.env.STAFF_PASSWORD = 'a-long-local-staff-password';
    process.env.SESSION_SECRET = 'test-secret-with-more-than-thirty-two-bytes';
    const auth = new AuthService();
    const token = auth.createLoginCsrfToken();

    expect(auth.loginCsrfCookie(token)).toContain('HttpOnly');
    expect(auth.verifyLoginCsrf(auth.loginCsrfCookie(token), token)).toBe(true);
    expect(auth.verifyLoginCsrf(auth.loginCsrfCookie(token), 'wrong-token')).toBe(false);
    expect(auth.verifyLoginCsrf(undefined, token)).toBe(false);
  });

  it('rejects tampered, malformed, and missing session cookies', () => {
    process.env.STAFF_PASSWORD = 'a-long-local-staff-password';
    process.env.SESSION_SECRET = 'test-secret-with-more-than-thirty-two-bytes';
    const auth = new AuthService();
    const created = auth.createSession();
    const [payload, signature] = created.token.split('.');
    const replacement = signature[0] === 'A' ? 'B' : 'A';
    const tampered = `${payload}.${replacement}${signature.slice(1)}`;

    expect(auth.readSession(undefined)).toBeNull();
    expect(auth.readSession('agentclinic_session=malformed')).toBeNull();
    expect(auth.readSession(`agentclinic_session=${tampered}`)).toBeNull();
  });
});

function restoreEnvironment(name: string, value: string | undefined): void {
  if (value === undefined) {
    delete process.env[name];
  } else {
    process.env[name] = value;
  }
}
