import { Inject, Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { PG_POOL } from '../database/database.module.js';

@Injectable()
export class TrayectoriaService {
  constructor(@Inject(PG_POOL) private readonly pool: Pool) {}

  async construirTrayectoria(idEstudiante: number) {
    const historialQuery = `
      SELECT oa.id_oferta, oa.codigo_oferta, oa.nombre, oa.tipo_formacion,
             oa.area_tematica, oa.creditos, oa.horas_certificacion,
             he.estado, he.periodo_academico
      FROM historial_estudiante he
      JOIN oferta_academica oa ON oa.id_oferta = he.id_oferta
      WHERE he.id_estudiante = $1
      ORDER BY he.periodo_academico, oa.nombre;
    `;

    const competenciasQuery = `
      SELECT c.id_competencia, c.nombre_competencia, c.categoria,
             COALESCE(SUM(oc.peso_aporte), 0)::int AS puntaje_acumulado
      FROM historial_estudiante he
      JOIN oferta_competencias oc ON oc.id_oferta = he.id_oferta
      JOIN competencias c ON c.id_competencia = oc.id_competencia
      WHERE he.id_estudiante = $1
        AND he.estado IN ('aprobado', 'cursando')
      GROUP BY c.id_competencia, c.nombre_competencia, c.categoria
      ORDER BY puntaje_acumulado DESC;
    `;

    const [historialRes, competenciasRes] = await Promise.all([
      this.pool.query(historialQuery, [idEstudiante]),
      this.pool.query(competenciasQuery, [idEstudiante]),
    ]);

    return {
      historial: historialRes.rows,
      competencias: competenciasRes.rows,
      recomendaciones: [],
    };
  }

  async obtenerCatalogoConCompetencias() {
    const query = `
      SELECT
        oa.id_oferta,
        oa.codigo_oferta,
        oa.nombre,
        oa.tipo_formacion,
        oa.area_tematica,
        oa.semestre_sugerido,
        oa.creditos,
        oa.horas_certificacion,
        oa.nivel,
        COALESCE(
          json_agg(
            json_build_object(
              'id_competencia', c.id_competencia,
              'nombre_competencia', c.nombre_competencia,
              'categoria', c.categoria,
              'peso_aporte', oc.peso_aporte
            )
          ) FILTER (WHERE c.id_competencia IS NOT NULL),
          '[]'::json
        ) AS competencias
      FROM oferta_academica oa
      LEFT JOIN oferta_competencias oc ON oc.id_oferta = oa.id_oferta
      LEFT JOIN competencias c ON c.id_competencia = oc.id_competencia
      GROUP BY oa.id_oferta
      ORDER BY oa.tipo_formacion, oa.nombre;
    `;
    const { rows } = await this.pool.query(query);
    return rows;
  }
}
