import { Injectable, NotFoundException } from '@nestjs/common';
import { ChatsRepository } from './chats.repository';
import { CreateChatDto } from './dto/create-chat.dto';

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
  const chat = await this.chatsRepository.findByIdAndUser(
    userId,
    chatId,
  );

  if (!chat) {
    throw new NotFoundException('Chat not found');
  }

  return chat;
}
}
