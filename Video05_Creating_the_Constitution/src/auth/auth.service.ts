import { Injectable } from '@nestjs/common';
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

export const SESSION_COOKIE_NAME = 'agentclinic_session';
export const LOGIN_CSRF_COOKIE_NAME = 'agentclinic_login_csrf';
export const SESSION_MAX_AGE_SECONDS = 8 * 60 * 60;

export type StaffSession = {
  csrfToken: string;
  expiresAt: number;
};

type SessionPayload = StaffSession;

@Injectable()
export class AuthService {
  private readonly staffPassword: string;
  private readonly sessionSecret: string;

  constructor() {
    const staffPassword = process.env.STAFF_PASSWORD;
    const sessionSecret = process.env.SESSION_SECRET;

    if (!staffPassword || staffPassword.length < 12) {
      throw new Error('STAFF_PASSWORD must contain at least 12 characters.');
    }

    if (!sessionSecret || Buffer.byteLength(sessionSecret) < 32) {
      throw new Error('SESSION_SECRET must contain at least 32 bytes.');
    }

    this.staffPassword = staffPassword;
    this.sessionSecret = sessionSecret;
  }

  verifyPassword(candidate: string): boolean {
    const expectedHash = createHash('sha256').update(this.staffPassword).digest();
    const candidateHash = createHash('sha256').update(candidate).digest();
    return timingSafeEqual(expectedHash, candidateHash);
  }

  createSession(): { token: string; csrfToken: string; expiresAt: number } {
    const expiresAt = Date.now() + SESSION_MAX_AGE_SECONDS * 1000;
    const csrfToken = randomBytes(32).toString('base64url');
    const payload = Buffer.from(JSON.stringify({ csrfToken, expiresAt })).toString('base64url');
    const signature = this.sign(payload);

    return { token: `${payload}.${signature}`, csrfToken, expiresAt };
  }

  createLoginCsrfToken(): string {
    return randomBytes(32).toString('base64url');
  }

  verifyLoginCsrf(cookieHeader: string | undefined, candidate: unknown): boolean {
    const expectedToken = this.cookieValue(cookieHeader, LOGIN_CSRF_COOKIE_NAME);
    if (!expectedToken || typeof candidate !== 'string') {
      return false;
    }

    const expected = Buffer.from(expectedToken);
    const provided = Buffer.from(candidate);
    return expected.length === provided.length && timingSafeEqual(expected, provided);
  }

  readSession(cookieHeader: string | undefined): StaffSession | null {
    const token = this.cookieValue(cookieHeader, SESSION_COOKIE_NAME);
    if (!token) {
      return null;
    }
    const separator = token.lastIndexOf('.');
    if (separator <= 0) {
      return null;
    }

    const payload = token.slice(0, separator);
    const receivedSignature = Buffer.from(token.slice(separator + 1), 'base64url');
    const expectedSignature = Buffer.from(this.sign(payload), 'base64url');
    if (
      receivedSignature.length !== expectedSignature.length ||
      !timingSafeEqual(receivedSignature, expectedSignature)
    ) {
      return null;
    }

    let session: SessionPayload;
    try {
      session = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as SessionPayload;
    } catch {
      return null;
    }

    if (
      typeof session.csrfToken !== 'string' ||
      typeof session.expiresAt !== 'number' ||
      session.expiresAt <= Date.now()
    ) {
      return null;
    }

    return session;
  }

  verifyCsrf(session: StaffSession | null, candidate: unknown): boolean {
    if (!session || typeof candidate !== 'string') {
      return false;
    }

    const expected = Buffer.from(session.csrfToken);
    const provided = Buffer.from(candidate);
    return expected.length === provided.length && timingSafeEqual(expected, provided);
  }

  sessionCookie(token: string): string {
    const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
    return `${SESSION_COOKIE_NAME}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_MAX_AGE_SECONDS}${secure}`;
  }

  loginCsrfCookie(token: string): string {
    const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
    return `${LOGIN_CSRF_COOKIE_NAME}=${token}; Path=/login; HttpOnly; SameSite=Lax; Max-Age=600${secure}`;
  }

  clearedSessionCookie(): string {
    const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
    return `${SESSION_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`;
  }

  clearedLoginCsrfCookie(): string {
    const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
    return `${LOGIN_CSRF_COOKIE_NAME}=; Path=/login; HttpOnly; SameSite=Lax; Max-Age=0${secure}`;
  }

  private sign(payload: string): string {
    return createHmac('sha256', this.sessionSecret).update(payload).digest('base64url');
  }

  private cookieValue(cookieHeader: string | undefined, name: string): string | null {
    if (!cookieHeader) {
      return null;
    }

    const cookie = cookieHeader
      .split(';')
      .map((part) => part.trim())
      .find((part) => part.startsWith(`${name}=`));

    return cookie ? cookie.slice(name.length + 1) : null;
  }
}
