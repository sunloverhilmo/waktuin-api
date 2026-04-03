import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { StringValue } from 'ms';
import { AppConfigService } from '../config/config.service'; // src/common/config/config.service

export interface JwtPayload {
  sub: string; // user id
  email?: string;
  role?: string;
  [key: string]: unknown;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export interface TokenVerifyResult<T = JwtPayload> {
  valid: boolean;
  expired: boolean;
  payload: T | null;
}

@Injectable()
export class JwtUtil {
  constructor(
    private readonly jwtService: JwtService,
    private readonly config: AppConfigService,
  ) {}

  // ─── Sign ────────────────────────────────────────────────────────────────

  signAccessToken(payload: JwtPayload): string {
    return this.jwtService.sign(payload, {
      secret: this.config.jwtAccessSecret,
      expiresIn: this.config.jwtAccessExpiresIn,
    });
  }

  signRefreshToken(payload: JwtPayload): string {
    return this.jwtService.sign(payload, {
      secret: this.config.jwtRefreshSecret,
      expiresIn: this.config.jwtRefreshExpiresIn,
    });
  }

  signTokenPair(payload: JwtPayload): TokenPair {
    return {
      accessToken: this.signAccessToken(payload),
      refreshToken: this.signRefreshToken(payload),
    };
  }

  /**
   * Generic sign — cocok untuk custom token (misal: email verification, reset password)
   */
  sign(payload: JwtPayload, secret: string, expiresIn: StringValue): string {
    return this.jwtService.sign(payload, { secret, expiresIn });
  }

  // ─── Verify ──────────────────────────────────────────────────────────────

  verifyAccessToken<T extends JwtPayload = JwtPayload>(
    token: string,
  ): TokenVerifyResult<T> {
    return this.verify<T>(token, this.config.jwtAccessSecret);
  }

  verifyRefreshToken<T extends JwtPayload = JwtPayload>(
    token: string,
  ): TokenVerifyResult<T> {
    return this.verify<T>(token, this.config.jwtRefreshSecret);
  }

  verify<T extends JwtPayload = JwtPayload>(
    token: string,
    secret: string,
  ): TokenVerifyResult<T> {
    try {
      const payload = this.jwtService.verify<T>(token, { secret });
      return { valid: true, expired: false, payload };
    } catch (err: unknown) {
      const expired = err instanceof Error && err.name === 'TokenExpiredError';
      return { valid: false, expired, payload: null };
    }
  }

  // ─── Decode (no verify) ───────────────────────────────────────────────────

  decode<T extends JwtPayload = JwtPayload>(token: string): T | null {
    try {
      return this.jwtService.decode(token);
    } catch {
      return null;
    }
  }

  // ─── Helpers ──────────────────────────────────────────────────────────────

  /**
   * Extract token dari Authorization header "Bearer <token>"
   */
  extractBearerToken(authHeader?: string): string | null {
    if (!authHeader?.startsWith('Bearer ')) return null;
    return authHeader.slice(7);
  }

  /**
   * Cek apakah token sudah expired tanpa throw error
   */
  isExpired(token: string, secret: string): boolean {
    const { expired, valid } = this.verify(token, secret);
    return !valid && expired;
  }
}
