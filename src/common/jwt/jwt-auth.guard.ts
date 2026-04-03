import {
  CanActivate,
  ExecutionContext,
  Injectable,
  SetMetadata,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { JwtUtil } from './jwt-util';

export const IS_PUBLIC_KEY = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtUtil: JwtUtil,
    private readonly reflector: Reflector,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<Request>();
    const token = this.jwtUtil.extractBearerToken(
      request.headers.authorization,
    );

    if (!token) throw new UnauthorizedException('Token tidak ditemukan');

    const { valid, expired, payload } = this.jwtUtil.verifyAccessToken(token);

    if (expired) throw new UnauthorizedException('Token sudah expired');
    if (!valid || !payload)
      throw new UnauthorizedException('Token tidak valid');

    (request as Request & { user: typeof payload }).user = payload;
    return true;
  }
}
