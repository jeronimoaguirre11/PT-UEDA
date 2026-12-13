import { Module } from '@nestjs/common';
import { DatabaseModule } from './database/database.module.js';
import { AuthModule } from './auth/auth.module.js';
import { TrayectoriaModule } from './trayectoria/trayectoria.module.js';
import { ChatbotModule } from './chatbot/chatbot.module.js';

@Module({
  imports: [DatabaseModule, AuthModule, TrayectoriaModule, ChatbotModule],
})
export class AppModule {}
