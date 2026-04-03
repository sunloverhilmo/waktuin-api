import { Global, Module } from '@nestjs/common';
import { AppConfigModule } from '../config/config.module';
import { MailerService } from './mailer.service';

@Global()
@Module({
  imports: [AppConfigModule],
  providers: [MailerService],
  exports: [MailerService],
})
export class MailerModule {}
