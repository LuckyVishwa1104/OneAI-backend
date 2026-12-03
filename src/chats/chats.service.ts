import { Injectable, NotFoundException } from '@nestjs/common';
import { ChatsRepository } from './chats.repository';
import { CreateChatDto } from './dto/create-chat.dto';
import { UpdateChatDto } from './dto/update-chat.dto';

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

async updateChat(
  userId: number,
  chatId: number,
  dto: UpdateChatDto,
) {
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
}
