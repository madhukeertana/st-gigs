import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { RedisService } from './redis.service';
import { CryptoService } from './crypto.service';

@Global()
@Module({
  providers: [PrismaService, RedisService, CryptoService],
  exports: [PrismaService, RedisService, CryptoService],
})
export class CommonModule {}
