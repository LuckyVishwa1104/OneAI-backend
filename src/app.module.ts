import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { UsersModule } from './module/users/users.module';
import { AuthModule } from './auth/auth.module';
import { ConfigModule } from '@nestjs/config';
import { ChatsModule } from './module/chats/chats.module';
import { AiModule } from './module/ai/ai.module';

@Module({
  imports: [PrismaModule, UsersModule, AuthModule, ConfigModule.forRoot({
      isGlobal: true,
    }), ChatsModule, AiModule,],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
