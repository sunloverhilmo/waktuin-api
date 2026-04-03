import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AppConfigModule } from '../config/config.module'; // src/common/config/config.module
import { JwtUtil } from './jwt-util';

@Module({
  imports: [AppConfigModule, JwtModule.register({})],
  providers: [JwtUtil],
  exports: [JwtUtil],
})
export class JwtUtilModule {}
