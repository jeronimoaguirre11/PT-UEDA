import { Module } from '@nestjs/common';
import { TrayectoriaController } from './trayectoria.controller.js';
import { TrayectoriaService } from './trayectoria.service.js';

@Module({
  controllers: [TrayectoriaController],
  providers: [TrayectoriaService],
})
export class TrayectoriaModule {}
