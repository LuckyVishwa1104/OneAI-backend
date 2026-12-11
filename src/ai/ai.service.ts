
import {
  Injectable,
  BadRequestException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { GeminiProvider } from './providers/gemini.provider';
import {
  AIMessage,
  AIProviderName,
} from './interfaces/ai-provider.interface';

@Injectable()
export class AiService {
  constructor(
    private readonly configService: ConfigService,
    private readonly geminiProvider: GeminiProvider,
  ) {}

  async generateResponse(
    provider: AIProviderName,
    messages: AIMessage[],
    requestedModel?: string,
  ): Promise<{
    content: string;
    provider: AIProviderName;
    model: string;
  }> {
    switch (provider) {
      case 'GEMINI': {
        const model =
          requestedModel ||
          this.configService.get<string>('GEMINI_DEFAULT_MODEL');

        if (!model) {
          throw new ServiceUnavailableException(
            'Gemini default model is not configured',
          );
        }

        const content =
          await this.geminiProvider.generateResponse(
            messages,
            model,
          );

        return {
          content,
          provider,
          model,
        };
      }

      case 'OPENAI':
      case 'CLAUDE':
        throw new BadRequestException(
          `${provider} provider is not implemented yet`,
        );

      default:
        throw new BadRequestException(
          'Unsupported AI provider',
        );
    }
  }
}
