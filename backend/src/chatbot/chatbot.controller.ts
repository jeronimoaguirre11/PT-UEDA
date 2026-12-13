import { Body, Controller, Post } from '@nestjs/common';
import { ChatbotService } from './chatbot.service.js';

@Controller('chatbot')
export class ChatbotController {
  constructor(private readonly chatbotService: ChatbotService) {}

  @Post('consultar')
  async consultar(@Body() body: { idEstudiante: number; mensaje: string }) {
    return this.chatbotService.responderYRegistrar(
      body.idEstudiante,
      body.mensaje,
    );
  }
}
