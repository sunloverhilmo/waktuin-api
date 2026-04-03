import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { StringValue } from 'ms';

/**
 * Wrapper type-safe di atas ConfigService.
 * Tambahkan getter setiap ada env baru — hindari magic string di seluruh codebase.
 */
@Injectable()
export class AppConfigService {
  constructor(private readonly config: ConfigService) {}

  // ─── App ─────────────────────────────────────────────────────────────────

  get nodeEnv(): string {
    return this.config.get<string>('NODE_ENV')!;
  }

  get port(): number {
    return this.config.get<number>('PORT')!;
  }

  get isProduction(): boolean {
    return this.nodeEnv === 'production';
  }

  // ─── JWT ─────────────────────────────────────────────────────────────────

  get jwtAccessSecret(): string {
    return this.config.get<string>('JWT_ACCESS_SECRET')!;
  }

  get jwtRefreshSecret(): string {
    return this.config.get<string>('JWT_REFRESH_SECRET')!;
  }

  get jwtAccessExpiresIn(): StringValue {
    const value = this.config.get<string>('JWT_ACCESS_EXPIRES_IN')!;
    return value as StringValue;
  }

  get jwtRefreshExpiresIn(): StringValue {
    const value = this.config.get<string>('JWT_REFRESH_EXPIRES_IN')!;
    return value as StringValue;
  }

  // ─── Database ────────────────────────────────────────────────────────────

  get databaseUrl(): string {
    return this.config.get<string>('DATABASE_URL')!;
  }

  // ─── Mailer ──────────────────────────────────────────────────────────────

  get mailHost(): string {
    return this.config.getOrThrow<string>('MAIL_HOST');
  }

  get mailPort(): number {
    return this.config.getOrThrow<number>('MAIL_PORT');
  }

  get mailSecure(): boolean {
    return this.config.getOrThrow<boolean>('MAIL_SECURE');
  }

  get mailUser(): string {
    return this.config.getOrThrow<string>('MAIL_USER');
  }

  get mailPass(): string {
    return this.config.getOrThrow<string>('MAIL_PASS');
  }

  get mailFromName(): string {
    return this.config.getOrThrow<string>('MAIL_FROM_NAME');
  }

  get mailFromAddress(): string {
    return this.config.getOrThrow<string>('MAIL_FROM_ADDRESS');
  }
}
