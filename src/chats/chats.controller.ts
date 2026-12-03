import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import type { FastifyRequest } from 'fastify';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ChatsService } from './chats.service';
import { CreateChatDto } from './dto/create-chat.dto';

interface AuthenticatedRequest extends FastifyRequest {
  user: {
    id: number;
    userId?: string;
  };
}

@Controller('chats')
@UseGuards(JwtAuthGuard)
export class ChatsController {
  constructor(private readonly chatsService: ChatsService) {}

  @Post()
  async createChat(
    @Req() req: AuthenticatedRequest,
    @Body() dto: CreateChatDto,
  ) {
    return this.chatsService.createChat(req.user.id, dto);
  }

  @Get()
  async getUserChats(@Req() req: AuthenticatedRequest) {
    return this.chatsService.getUserChats(req.user.id);
  }
}
