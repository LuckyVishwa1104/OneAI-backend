
import {
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenAI } from '@google/genai';

import {
  AIMessage,
  AIProvider,
} from '../interfaces/ai-provider.interface';

@Injectable()
export class GeminiProvider implements AIProvider {
  private readonly ai: GoogleGenAI;

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY');

    if (!apiKey) {
      throw new ServiceUnavailableException(
        'Gemini API key is not configured',
      );
    }

    this.ai = new GoogleGenAI({ apiKey });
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
      throw new Error('Conversation history cannot be empty');
    }

    const response = await this.ai.models.generateContent({
      model,
      contents: conversationHistory,
      ...(systemInstruction && {
        config: { systemInstruction },
      }),
    });

    const responseText = response.text?.trim();

    if (!responseText) {
      throw new Error('Gemini returned an empty response');
    }

    return responseText;
  }
}
