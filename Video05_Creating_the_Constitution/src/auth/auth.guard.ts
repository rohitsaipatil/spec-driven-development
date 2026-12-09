import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import type { Request } from 'express';
import { AuthService } from './auth.service';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const session = this.authService.readSession(request.headers.cookie);

    if (!session) {
      throw new UnauthorizedException('Please sign in to access clinic workflows.');
    }

    return true;
  }
}
