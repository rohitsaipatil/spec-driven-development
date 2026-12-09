import { Body, Controller, Get, Post, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { AuthService } from './auth.service';
import { LoginPage } from './login.page';

function renderLogin(csrfToken: string, error?: string): string {
  return `<!doctype html>${renderToStaticMarkup(createElement(LoginPage, { csrfToken, error }))}`;
}

@Controller()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Get('login')
  getLoginPage(@Res() response: Response): void {
    const csrfToken = this.authService.createLoginCsrfToken();
    response.setHeader('Set-Cookie', this.authService.loginCsrfCookie(csrfToken));
    response.type('html').send(renderLogin(csrfToken));
  }

  @Post('login')
  postLogin(
    @Body('password') password: unknown,
    @Body('_loginCsrf') csrfToken: unknown,
    @Req() request: Request,
    @Res() response: Response,
  ): void {
    if (!this.authService.verifyLoginCsrf(request.headers.cookie, csrfToken)) {
      response.status(403).type('html').send(
        renderLogin('', 'Refresh the sign-in page and try again.'),
      );
      return;
    }

    if (typeof password !== 'string' || !this.authService.verifyPassword(password)) {
      response.status(401).type('html').send(
        renderLogin(String(csrfToken), 'The staff password was not accepted.'),
      );
      return;
    }

    const session = this.authService.createSession();
    response.setHeader('Set-Cookie', [
      this.authService.sessionCookie(session.token),
      this.authService.clearedLoginCsrfCookie(),
    ]);
    response.redirect('/dashboard');
  }

  @Post('logout')
  postLogout(
    @Body('_csrf') csrfToken: unknown,
    @Res() response: Response,
  ): void {
    const cookieHeader = response.req.headers.cookie;
    const session = this.authService.readSession(cookieHeader);
    if (!this.authService.verifyCsrf(session, csrfToken)) {
      response.status(403).type('text').send('Invalid or expired CSRF token.');
      return;
    }

    response.setHeader('Set-Cookie', this.authService.clearedSessionCookie());
    response.redirect('/login');
  }
}
