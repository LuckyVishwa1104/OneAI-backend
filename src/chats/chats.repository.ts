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
}
