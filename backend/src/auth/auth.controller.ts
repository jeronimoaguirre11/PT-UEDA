import { Body, Controller, Post, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  async login(@Body() body: { correo: string; cedula: string }) {
    if (!body?.correo || !body?.cedula) {
      throw new UnauthorizedException('Debes ingresar correo y cédula.');
    }
    const estudiante = await this.authService.validarEstudiante(
      body.correo,
      body.cedula,
    );
    if (!estudiante) {
      throw new UnauthorizedException('Correo o cédula no encontrados.');
    }
    return { estudiante };
  }
}
