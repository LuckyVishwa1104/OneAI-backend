import {Injectable, BadRequestException,} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OpenAIProvider } from './providers/openai.provider';
import { AIMessage } from './interfaces/ai-provider.interface';

export type AIProviderName = 'OPENAI' | 'GEMINI' | 'CLAUDE';

@Injectable()
export class AiService {
    constructor(
    private readonly configService: ConfigService,
    private readonly openAIProvider: OpenAIProvider,
  ) {}

  async generateResponse(
    provider: AIProviderName,
    messages: AIMessage[],
    requestedModel?: string,
  ) {
    if (provider !== 'OPENAI') {
      throw new BadRequestException(
        `${provider} provider is not implemented yet`,
      );
    }

    const model =
      requestedModel ||
      this.configService.get<string>('OPENAI_DEFAULT_MODEL');

    if (!model) {
      throw new BadRequestException(
        'OpenAI model is not configured',
      );
    }

    const content = await this.openAIProvider.generateResponse(
      messages,
      model,
    );

    return {
      content,
      provider,
      model,
    };
  }
}
