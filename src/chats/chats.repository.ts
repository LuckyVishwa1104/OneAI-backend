import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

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
          orderBy: {
            createdAt: 'asc',
          },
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
}
