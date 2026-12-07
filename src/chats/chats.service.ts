import { Injectable, NotFoundException } from '@nestjs/common';
import { ChatsRepository } from './chats.repository';
import { CreateChatDto } from './dto/create-chat.dto';
import { UpdateChatDto } from './dto/update-chat.dto';
import { SendMessageDto } from './dto/send-message.dto';
import { EditMessageDto } from './dto/edit-message.dto';

@Injectable()
export class ChatsService {
  constructor(private readonly chatsRepository: ChatsRepository) {}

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
    const message = await this.chatsRepository.createUserMessage(
      userId,
      chatId,
      dto.content,
    );

    if (!message) {
      throw new NotFoundException('Chat not found');
    }

    return message;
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
