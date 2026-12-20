import {
  CanActivate,
  createParamDecorator,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  SetMetadata,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import jwt from 'jsonwebtoken';
import type { Role } from '@st-gigs/shared';
import { getEnv } from '../config/env';

export interface AuthUser {
  id: string;
  role: Role;
  email: string;
}

export const ROLES_KEY = 'roles';
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthUser => {
    const req = ctx.switchToHttp().getRequest<Request & { user?: AuthUser }>();
    if (!req.user) throw new UnauthorizedException('Authentication required');
    return req.user;
  },
);

@Injectable()
export class JwtAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<Request & { user?: AuthUser }>();
    const cookieName =
      getEnv().NODE_ENV === 'production' ? '__Host-stgigs_at' : 'stgigs_at';
    const token =
      (req.cookies?.[cookieName] as string | undefined) ??
      extractBearer(req.headers.authorization);

    if (!token) {
      throw new UnauthorizedException('Missing access token');
    }

    try {
      const payload = jwt.verify(token, getEnv().JWT_ACCESS_SECRET) as {
        sub: string;
        role: Role;
        email: string;
      };
      req.user = { id: payload.sub, role: payload.role, email: payload.email };
      return true;
    } catch {
      throw new UnauthorizedException('Invalid or expired access token');
    }
  }
}

@Injectable()
export class OptionalJwtAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<Request & { user?: AuthUser }>();
    const cookieName =
      getEnv().NODE_ENV === 'production' ? '__Host-stgigs_at' : 'stgigs_at';
    const token =
      (req.cookies?.[cookieName] as string | undefined) ??
      extractBearer(req.headers.authorization);
    if (!token) return true;
    try {
      const payload = jwt.verify(token, getEnv().JWT_ACCESS_SECRET) as {
        sub: string;
        role: Role;
        email: string;
      };
      req.user = { id: payload.sub, role: payload.role, email: payload.email };
    } catch {
      // ignore invalid optional token
    }
    return true;
  }
}

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!required || required.length === 0) return true;
    const req = context.switchToHttp().getRequest<Request & { user?: AuthUser }>();
    if (!req.user || !required.includes(req.user.role)) {
      throw new ForbiddenException('Insufficient permissions');
    }
    return true;
  }
}

function extractBearer(header?: string): string | undefined {
  if (!header) return undefined;
  const [scheme, token] = header.split(' ');
  return scheme?.toLowerCase() === 'bearer' ? token : undefined;
}
