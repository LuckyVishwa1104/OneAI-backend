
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

  resolveModel(
    provider: AIProviderName,
    requestedModel?: string,
  ): string {
    switch (provider) {
      case 'GEMINI': {
        const model =
          requestedModel ??
          this.configService.get<string>('GEMINI_DEFAULT_MODEL');

        if (!model) {
          throw new ServiceUnavailableException(
            'Gemini default model is not configured',
          );
        }

        return model;
      }

      case 'OPENAI':
      case 'CLAUDE':
        throw new BadRequestException(
          `${provider} provider is not implemented yet`,
        );

      default:
        throw new BadRequestException('Unsupported AI provider');
    }
  }

  async generateResponse(
    provider: AIProviderName,
    messages: AIMessage[],
    requestedModel?: string,
  ): Promise<{
    content: string;
    provider: AIProviderName;
    model: string;
  }> {
    const model = this.resolveModel(provider, requestedModel);

    let content: string;

    switch (provider) {
      case 'GEMINI':
        content = await this.geminiProvider.generateResponse(
          messages,
          model,
        );
        break;

      default:
        throw new BadRequestException(
          `${provider} provider is not implemented yet`,
        );
    }

    return {
      content,
      provider,
      model,
    };
  }
}
