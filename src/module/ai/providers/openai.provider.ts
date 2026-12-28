import {
  Injectable,
  InternalServerErrorException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';

import {
  AIMessage,
  AIProvider,
} from '../interfaces/ai-provider.interface';

@Injectable()
export class OpenAIProvider implements AIProvider {
  constructor(
    private readonly configService: ConfigService,
  ) {}

  async generateResponse(
    messages: AIMessage[],
    model: string,
  ): Promise<string> {
    const apiKey = this.configService.get<string>(
      'OPENAI_API_KEY',
    );

    if (!apiKey) {
      throw new ServiceUnavailableException(
        'OpenAI API key is not configured',
      );
    }

    try {
      const client = new OpenAI({
        apiKey,
      });

      const response = await client.responses.create({
        model,
        input: messages,
      });

      const content = response.output_text?.trim();

      if (!content) {
        throw new Error('OpenAI returned an empty response');
      }

      return content;
    } catch (error) {
      if (error instanceof ServiceUnavailableException) {
        throw error;
      }

      throw new InternalServerErrorException(
        'Failed to generate response from OpenAI',
      );
    }
  }
}