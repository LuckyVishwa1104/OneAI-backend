export type AIProviderName = 'GEMINI' | 'OPENAI' | 'CLAUDE';
export type AIMessageRole = 'system' | 'user' | 'assistant';

export interface AIMessage {
  role: AIMessageRole;
  content: string;
}

export interface AIProvider {
  generateResponse(
    messages: AIMessage[],
    model: string,
  ): Promise<string>;
}