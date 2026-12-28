import { Module } from '@nestjs/common';
import { AiService } from './ai.service';
import { AiController } from './ai.controller';
import { ConfigModule } from '@nestjs/config';
import { GeminiProvider } from './providers/gemini.provider';

@Module({
  imports: [ConfigModule],
  controllers: [AiController],
  providers: [AiService, GeminiProvider, ],
  exports: [AiService],
})
export class AiModule {}
