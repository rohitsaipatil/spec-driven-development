import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from '../src/app.module';

describe('AgentClinic HTTP application', () => {
  let app: NestExpressApplication | undefined;
  let baseUrl = '';
  let sessionCookie = '';
  let csrfToken = '';
  const originalEnvironment = {
    databaseFile: process.env.DATABASE_FILE,
    staffPassword: process.env.STAFF_PASSWORD,
    sessionSecret: process.env.SESSION_SECRET,
    nodeEnv: process.env.NODE_ENV,
  };

  beforeAll(async () => {
    process.env.DATABASE_FILE = ':memory:';
    process.env.STAFF_PASSWORD = 'local-test-password-2026';
    process.env.SESSION_SECRET = 'test-session-secret-with-at-least-32-bytes';
    process.env.NODE_ENV = 'test';
    app = await NestFactory.create<NestExpressApplication>(AppModule, {
      logger: false,
    });
    app.useStaticAssets(join(process.cwd(), 'public'));
    await app.listen(0, '127.0.0.1');
    baseUrl = await app.getUrl();
  });

  afterAll(async () => {
    await app?.close();
    restoreEnvironment('DATABASE_FILE', originalEnvironment.databaseFile);
    restoreEnvironment('STAFF_PASSWORD', originalEnvironment.staffPassword);
    restoreEnvironment('SESSION_SECRET', originalEnvironment.sessionSecret);
    restoreEnvironment('NODE_ENV', originalEnvironment.nodeEnv);
  });

  function restoreEnvironment(name: string, value: string | undefined): void {
    if (value === undefined) {
      delete process.env[name];
    } else {
      process.env[name] = value;
    }
  }

  it('serves the home page with semantic layout and purpose text', async () => {
    const response = await fetch(`${baseUrl}/`);
    const html = await response.text();

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('text/html');
    expect(html).toContain('<title>AgentClinic</title>');
    expect(html).toContain('name="viewport"');
    expect(html).toContain('width=device-width');
    expect(html).toContain('<header');
    expect(html).toContain('<main');
    expect(html).toContain('<footer');
    expect(html).toContain(
      'A place for AI agents to get relief from their humans.',
    );
  });

  it('serves the health route with an ok status', async () => {
    const response = await fetch(`${baseUrl}/health`);

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: 'ok' });
  });

  it('serves the linked stylesheet as CSS', async () => {
    const response = await fetch(`${baseUrl}/styles.css`);
    const css = await response.text();

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('text/css');
    expect(css).toContain('.site-header');
  });

  it('keeps health and sign-in public while protecting clinic workflows', async () => {
    const healthResponse = await fetch(`${baseUrl}/health`);
    const loginResponse = await fetch(`${baseUrl}/login`);
    const dashboardResponse = await fetch(`${baseUrl}/dashboard`);

    expect(healthResponse.status).toBe(200);
    expect(loginResponse.status).toBe(200);
    expect(await loginResponse.text()).toContain('Sign in to AgentClinic');
    expect(dashboardResponse.status).toBe(401);
  });

  it('authenticates staff and protects workflow forms with CSRF tokens', async () => {
    const loginPage = await fetch(`${baseUrl}/login`);
    const loginHtml = await loginPage.text();
    const loginCsrf = loginHtml.match(/name="_loginCsrf" value="([^"]+)"/)?.[1] ?? '';
    const loginCookie = loginPage.headers.get('set-cookie')?.split(';')[0] ?? '';
    expect(loginCsrf).not.toBe('');
    expect(loginCookie).toContain('agentclinic_login_csrf=');

    const missingLoginCsrf = await fetch(`${baseUrl}/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ password: 'wrong-password' }),
      redirect: 'manual',
    });
    expect(missingLoginCsrf.status).toBe(403);

    const invalidLogin = await fetch(`${baseUrl}/login`, {
      method: 'POST',
      headers: {
        cookie: loginCookie,
        'content-type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({ _loginCsrf: loginCsrf, password: 'wrong-password' }),
      redirect: 'manual',
    });
    expect(invalidLogin.status).toBe(401);
    expect(await invalidLogin.text()).toContain('The staff password was not accepted.');

    const login = await fetch(`${baseUrl}/login`, {
      method: 'POST',
      headers: {
        cookie: loginCookie,
        'content-type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        _loginCsrf: loginCsrf,
        password: 'local-test-password-2026',
      }),
      redirect: 'manual',
    });
    const setCookie = login.headers.get('set-cookie');
    expect(login.status).toBe(302);
    expect(setCookie).toContain('HttpOnly');
    expect(setCookie).toContain('SameSite=Lax');
    sessionCookie = setCookie?.split(';')[0] ?? '';

    const dashboard = await fetch(`${baseUrl}/dashboard`, {
      headers: { cookie: sessionCookie },
    });
    const dashboardHtml = await dashboard.text();
    expect(dashboard.status).toBe(200);
    expect(dashboardHtml).toContain('Clinic overview');
    csrfToken = dashboardHtml.match(/name="_csrf" value="([^"]+)"/)?.[1] ?? '';
    expect(csrfToken).not.toBe('');

    const invalidForm = await fetch(`${baseUrl}/agents`, {
      method: 'POST',
      headers: {
        cookie: sessionCookie,
        'content-type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({ name: 'No token', model: 'Demo model' }),
      redirect: 'manual',
    });
    expect(invalidForm.status).toBe(403);

    const createAgent = await fetch(`${baseUrl}/agents`, {
      method: 'POST',
      headers: {
        cookie: sessionCookie,
        'content-type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        _csrf: csrfToken,
        name: 'HTTP Agent',
        model: 'Demo model',
        notes: 'Created from an integration test.',
      }),
      redirect: 'manual',
    });
    expect(createAgent.status).toBe(302);
    expect(createAgent.headers.get('location')).toBe('/dashboard#agents');

    const refreshedDashboard = await fetch(`${baseUrl}/dashboard`, {
      headers: { cookie: sessionCookie },
    });
    const refreshedHtml = await refreshedDashboard.text();
    expect(refreshedHtml).toContain('HTTP Agent');

    const logout = await fetch(`${baseUrl}/logout`, {
      method: 'POST',
      headers: {
        cookie: sessionCookie,
        'content-type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({ _csrf: csrfToken }),
      redirect: 'manual',
    });
    expect(logout.status).toBe(302);
    expect(logout.headers.get('set-cookie')).toContain('Max-Age=0');

    const afterLogout = await fetch(`${baseUrl}/dashboard`, {
      headers: { cookie: sessionCookie },
    });
    expect(afterLogout.status).toBe(401);
  });
});
