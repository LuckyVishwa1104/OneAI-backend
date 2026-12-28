import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';

import { ChatsRepository } from './chats.repository';
import { CreateChatDto } from './dto/create-chat.dto';
import { UpdateChatDto } from './dto/update-chat.dto';
import { SendMessageDto } from './dto/send-message.dto';
import { EditMessageDto } from './dto/edit-message.dto';

import { AiService } from '../../ai/ai.service';
import {
  AIMessage,
  AIProviderName,
} from '../../ai/interfaces/ai-provider.interface';

@Injectable()
export class ChatsService {
  constructor(
    private readonly chatsRepository: ChatsRepository,
    private readonly aiService: AiService,
  ) {}

  async createChat(userId: number, dto: CreateChatDto) {
    return this.chatsRepository.create(userId, dto.title);
  }

  async getUserChats(userId: number) {
    return this.chatsRepository.findAllByUser(userId);
  }

  async getChatById(userId: number, chatId: number) {
    const chat = await this.chatsRepository.findByIdAndUser(userId, chatId);

    if (!chat) {
      throw new NotFoundException('Chat not found');
    }

    return chat;
  }

  async updateChat(userId: number, chatId: number, dto: UpdateChatDto) {
    const chat = await this.chatsRepository.updateTitle(
      userId,
      chatId,
      dto.title,
    );

    if (!chat) {
      throw new NotFoundException('Chat not found');
    }

    return chat;
  }

  async deleteChat(userId: number, chatId: number) {
    const deleted = await this.chatsRepository.deleteByIdAndUser(
      userId,
      chatId,
    );

    if (!deleted) {
      throw new NotFoundException('Chat not found');
    }

    return {
      message: 'Chat deleted successfully',
    };
  }

  async sendMessage(userId: number, chatId: number, dto: SendMessageDto) {
    // 1. Save the user's message.
    const userMessage = await this.chatsRepository.createUserMessage(
      userId,
      chatId,
      dto.content,
    );

    if (!userMessage) {
      throw new NotFoundException('Chat not found');
    }

    // 2. Select the provider. Gemini is the default.
    const provider: AIProviderName = dto.provider ?? 'GEMINI';

    // 3. Resolve the model before creating a pending message.
    const model = this.aiService.resolveModel(provider, dto.model);

    // 4. Retrieve completed conversation history.
    const conversation =
      await this.chatsRepository.findConversationMessages(chatId);

    const messages: AIMessage[] = conversation.map((message) => ({
      role: message.role.toLowerCase() as AIMessage['role'],
      content: message.content,
    }));

    // 5. Create a pending assistant message.
    const pendingMessage =
      await this.chatsRepository.createPendingAssistantMessage(
        chatId,
        provider,
        model,
      );

    try {
      // 6. Generate the AI response.
      const result = await this.aiService.generateResponse(
        provider,
        messages,
        model,
      );

      // 7. Save the completed assistant response.
      const assistantMessage =
        await this.chatsRepository.completeAssistantMessage(
          chatId,
          pendingMessage.id,
          result.content,
        );

      return {
        userMessage,
        assistantMessage,
      };
    } catch (error) {
      // 8. Mark the assistant message as failed.
      await this.chatsRepository.failAssistantMessage(
        chatId,
        pendingMessage.id,
      );

      throw error;
    }
  }

  async editMessage(
    userId: number,
    chatId: number,
    messageId: number,
    dto: EditMessageDto,
  ) {
    const result = await this.chatsRepository.editUserMessage(
      userId,
      chatId,
      messageId,
      dto.content,
    );

    if (!result) {
      throw new NotFoundException('Chat or user message not found');
    }

    return result;
  }
}
