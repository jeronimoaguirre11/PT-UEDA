import { Inject, Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { PG_POOL } from '../database/database.module.js';

@Injectable()
export class AuthService {
  constructor(@Inject(PG_POOL) private readonly pool: Pool) {}

  async validarEstudiante(correo: string, cedula: string) {
    const query = `
      SELECT e.id_estudiante, e.codigo_estudiantil, e.nombre_completo,
             e.correo_institucional, e.semestre_actual, e.interes_principal,
             e.meta_profesional, p.id_programa, p.nombre_programa, p.enfoque_base
      FROM estudiantes e
      JOIN programas p ON p.id_programa = e.id_programa
      WHERE LOWER(e.correo_institucional) = LOWER($1)
        AND e.cedula = $2
      LIMIT 1;
    `;
    const { rows } = await this.pool.query(query, [
      correo.trim(),
      cedula.trim(),
    ]);
    return rows[0] || null;
  }
}
