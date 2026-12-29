import {
  Injectable,
  Logger,
  BadRequestException,
  HttpException,
  HttpStatus,
  ServiceUnavailableException,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenAI } from '@google/genai';

import { AIMessage, AIProvider } from '../interfaces/ai-provider.interface';

@Injectable()
export class GeminiProvider implements AIProvider {
  private readonly ai: GoogleGenAI;
  private readonly logger = new Logger(GeminiProvider.name);

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY');

    if (!apiKey) {
      throw new ServiceUnavailableException('Gemini API key is not configured');
    }

    this.ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        timeout: 30000,
        retryOptions: {
          attempts: 3,
          initialDelay: 1000,
          maxDelay: 4000,
          expBase: 2,
          jitter: 1,
          httpStatusCodes: [408, 429, 500, 502, 503, 504, 529],
        },
      },
    });
  }

  async generateResponse(
    messages: AIMessage[],
    model: string,
  ): Promise<string> {
    const systemInstruction = messages
      .filter((message) => message.role === 'system')
      .map((message) => message.content)
      .join('\n');

    const conversationHistory = messages
      .filter((message) => message.role !== 'system')
      .map((message) => ({
        role: message.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: message.content }],
      }));

    if (conversationHistory.length === 0) {
      throw new BadRequestException('Conversation history cannot be empty');
    }

    try {
      const response = await this.ai.models.generateContent({
        model,
        contents: conversationHistory,
        ...(systemInstruction && {
          config: { systemInstruction },
        }),
      });

      const responseText = response.text?.trim();

      if (!responseText) {
        throw new ServiceUnavailableException(
          'Gemini returned an empty response',
        );
      }

      return responseText;
    } catch (error: unknown) {
      // Preserve already classified application exceptions.
      if (error instanceof HttpException) {
        throw error;
      }
      const status =
        typeof error === 'object' &&
        error !== null &&
        'status' in error &&
        typeof error.status === 'number'
          ? error.status
          : undefined;

      this.logger.error(
        `Gemini request failed${status ? ` with HTTP ${status}` : ''}`,
      );

      if (status === 400) {
        throw new BadRequestException(
          'Gemini rejected the request. Please check the message and model selection.',
        );
      }

      if (status === 429) {
        throw new HttpException(
          'Gemini is temporarily rate-limited. Please try again shortly.',
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }

      if (status === 401 || status === 403) {
        throw new InternalServerErrorException(
          'Gemini authentication or configuration failed. Please contact support.',
        );
      }

      if (status === 408 || (status !== undefined && status >= 500)) {
        throw new ServiceUnavailableException(
          'Gemini is temporarily unavailable. Please try again later.',
        );
      }

      throw new ServiceUnavailableException(
        'Unable to generate an AI response right now. Please try again later.',
      );
    }
  }
}
