import { Global, Module } from '@nestjs/common';
import { HashUtil } from './hash.util';

@Global()
@Module({
  providers: [HashUtil],
  exports: [HashUtil],
})
export class HashModule {}
