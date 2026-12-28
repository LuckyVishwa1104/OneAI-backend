import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class ChatsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, title?: string) {
    return this.prisma.chat.create({
      data: {
        userId,
        ...(title ? { title } : {}),
      },
    });
  }

  async findAllByUser(userId: number) {
    return this.prisma.chat.findMany({
      where: {
        userId,
      },
      orderBy: {
        updatedAt: 'desc',
      },
      select: {
        id: true,
        title: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            messages: true,
          },
        },
      },
    });
  }

  async findByIdAndUser(userId: number, chatId: number) {
    return this.prisma.chat.findFirst({
      where: {
        id: chatId,
        userId,
      },
      include: {
        messages: {
          orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
        },
      },
    });
  }

  async updateTitle(userId: number, chatId: number, title: string) {
    const result = await this.prisma.chat.updateMany({
      where: {
        id: chatId,
        userId,
      },
      data: {
        title,
      },
    });

    if (result.count === 0) {
      return null;
    }

    return this.prisma.chat.findFirst({
      where: {
        id: chatId,
        userId,
      },
    });
  }

  async deleteByIdAndUser(userId: number, chatId: number) {
    const result = await this.prisma.chat.deleteMany({
      where: {
        id: chatId,
        userId,
      },
    });

    return result.count > 0;
  }

  async createUserMessage(userId: number, chatId: number, content: string) {
    return this.prisma.$transaction(async (tx) => {
      const chat = await tx.chat.findFirst({
        where: {
          id: chatId,
          userId,
        },
        select: {
          id: true,
        },
      });

      if (!chat) {
        return null;
      }

      const message = await tx.message.create({
        data: {
          chatId,
          role: 'USER',
          content,
        },
      });

      await tx.chat.update({
        where: {
          id: chatId,
        },
        data: {
          updatedAt: new Date(),
        },
      });

      return message;
    });
  }

  async editUserMessage(
    userId: number,
    chatId: number,
    messageId: number,
    content: string,
  ) {
    return this.prisma.$transaction(async (tx) => {
      // 1. Verify that the chat belongs to the user.
      const chat = await tx.chat.findFirst({
        where: {
          id: chatId,
          userId,
        },
        select: {
          id: true,
        },
      });

      if (!chat) {
        return null;
      }

      // 2. Find the user message that needs editing.
      const existingMessage = await tx.message.findFirst({
        where: {
          id: messageId,
          chatId,
          role: 'USER',
        },
      });

      if (!existingMessage) {
        return null;
      }

      // 3. Identify and delete all messages after this message.
      // ID is used as a tie-breaker when timestamps are identical.
      const deletedMessages = await tx.message.deleteMany({
        where: {
          chatId,
          OR: [
            {
              createdAt: {
                gt: existingMessage.createdAt,
              },
            },
            {
              createdAt: existingMessage.createdAt,
              id: {
                gt: existingMessage.id,
              },
            },
          ],
        },
      });

      // 4. Update the original user message.
      const updatedMessage = await tx.message.update({
        where: {
          id: messageId,
        },
        data: {
          content,
        },
      });

      // 5. Update chat activity.
      await tx.chat.update({
        where: {
          id: chatId,
        },
        data: {
          updatedAt: new Date(),
        },
      });

      return {
        message: updatedMessage,
        deletedMessagesCount: deletedMessages.count,
      };
    });
  }

  // Retrieve completed conversation history for AI context.
  async findConversationMessages(chatId: number) {
    return this.prisma.message.findMany({
      where: {
        chatId,
        status: 'COMPLETED',
      },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
      select: {
        role: true,
        content: true,
      },
    });
  }

  // Create an assistant message before requesting the AI response.
  async createPendingAssistantMessage(
    chatId: number,
    provider: 'GEMINI' | 'OPENAI' | 'CLAUDE',
    model: string,
  ) {
    return this.prisma.message.create({
      data: {
        chatId,
        role: 'ASSISTANT',
        content: '',
        provider,
        model,
        status: 'PENDING',
      },
    });
  }

  // Save the generated AI response.
  async completeAssistantMessage(
    chatId: number,
    messageId: number,
    content: string,
  ) {
    return this.prisma.$transaction(async (tx) => {
      const message = await tx.message.update({
        where: {
          id: messageId,
          chatId,
        },
        data: {
          content,
          status: 'COMPLETED',
        },
      });

      await tx.chat.update({
        where: { id: chatId },
        data: { updatedAt: new Date() },
      });

      return message;
    });
  }

  // Mark the assistant message as failed.
  async failAssistantMessage(chatId: number, messageId: number) {
    return this.prisma.$transaction(async (tx) => {
      const message = await tx.message.update({
        where: {
          id: messageId,
          chatId,
        },
        data: {
          status: 'FAILED',
        },
      });

      await tx.chat.update({
        where: { id: chatId },
        data: { updatedAt: new Date() },
      });

      return message;
    });
  }
}
