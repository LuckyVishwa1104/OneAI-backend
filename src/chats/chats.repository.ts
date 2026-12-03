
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
}
