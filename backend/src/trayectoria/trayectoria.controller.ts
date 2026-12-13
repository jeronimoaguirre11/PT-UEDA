import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { TrayectoriaService } from './trayectoria.service.js';

@Controller('trayectoria')
export class TrayectoriaController {
  constructor(private readonly trayectoriaService: TrayectoriaService) {}

  @Get('catalogo')
  async obtenerCatalogo() {
    return this.trayectoriaService.obtenerCatalogoConCompetencias();
  }

  @Get(':idEstudiante')
  async obtenerTrayectoria(
    @Param('idEstudiante', ParseIntPipe) idEstudiante: number,
  ) {
    return this.trayectoriaService.construirTrayectoria(idEstudiante);
  }
}
