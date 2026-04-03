import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import * as fs from 'fs';
import * as handlebars from 'handlebars';
import * as nodemailer from 'nodemailer';
import * as path from 'path';
import { AppConfigService } from '../config/config.service';

export interface SendMailOptions {
  to: string | string[];
  subject: string;
  template: string; // nama file template tanpa ekstensi, misal: 'welcome'
  context: Record<string, unknown>; // variabel yang di-inject ke template
}

@Injectable()
export class MailerService {
  private readonly logger = new Logger(MailerService.name);
  private readonly transporter: nodemailer.Transporter;
  private readonly templatesDir = path.join(__dirname, 'templates');

  constructor(private readonly config: AppConfigService) {
    this.transporter = nodemailer.createTransport({
      host: this.config.mailHost,
      port: this.config.mailPort,
      secure: this.config.mailSecure,
      auth: {
        user: this.config.mailUser,
        pass: this.config.mailPass,
      },
    });
  }

  async send(options: SendMailOptions): Promise<void> {
    const html = this.renderTemplate(options.template, options.context);
    const to = Array.isArray(options.to) ? options.to.join(', ') : options.to;

    try {
      await this.transporter.sendMail({
        from: `"${this.config.mailFromName}" <${this.config.mailFromAddress}>`,
        to,
        subject: options.subject,
        html,
      });

      this.logger.log(`Email terkirim ke ${to} — "${options.subject}"`);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      this.logger.error(`Gagal kirim email ke ${to}: ${message}`);
      throw new InternalServerErrorException('Gagal mengirim email');
    }
  }

  private renderTemplate(
    template: string,
    context: Record<string, unknown>,
  ): string {
    const filePath = path.join(this.templatesDir, `${template}.hbs`);

    if (!fs.existsSync(filePath)) {
      throw new InternalServerErrorException(
        `Template email "${template}" tidak ditemukan`,
      );
    }

    const source = fs.readFileSync(filePath, 'utf-8');
    const compiled = handlebars.compile(source);
    return compiled(context);
  }
}
