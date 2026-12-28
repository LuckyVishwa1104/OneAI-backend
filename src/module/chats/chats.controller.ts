import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Delete,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { FastifyRequest } from 'fastify';
import { UpdateChatDto } from './dto/update-chat.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { ChatsService } from './chats.service';
import { CreateChatDto } from './dto/create-chat.dto';
import { SendMessageDto } from './dto/send-message.dto';
import { EditMessageDto } from './dto/edit-message.dto';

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

  @Get(':id')
  async getChatById(
    @Req() req: AuthenticatedRequest,
    @Param('id', ParseIntPipe) chatId: number,
  ) {
    return this.chatsService.getChatById(req.user.id, chatId);
  }

  @Patch(':id')
  async updateChat(
    @Req() req: AuthenticatedRequest,
    @Param('id', ParseIntPipe) chatId: number,
    @Body() dto: UpdateChatDto,
  ) {
    return this.chatsService.updateChat(req.user.id, chatId, dto);
  }

  @Delete(':id')
  async deleteChat(
    @Req() req: AuthenticatedRequest,
    @Param('id', ParseIntPipe) chatId: number,
  ) {
    return this.chatsService.deleteChat(req.user.id, chatId);
  }

  @Post(':id/messages')
  async sendMessage(
    @Req() req: AuthenticatedRequest,
    @Param('id', ParseIntPipe) chatId: number,
    @Body() dto: SendMessageDto,
  ) {
    return this.chatsService.sendMessage(req.user.id, chatId, dto);
  }

  @Patch(':chatId/messages/:messageId')
async editMessage(
  @Req() req: AuthenticatedRequest,
  @Param('chatId', ParseIntPipe) chatId: number,
  @Param('messageId', ParseIntPipe) messageId: number,
  @Body() dto: EditMessageDto,
) {
  return this.chatsService.editMessage(
    req.user.id,
    chatId,
    messageId,
    dto,
  );
}
}
