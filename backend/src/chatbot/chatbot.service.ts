import { Inject, Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { PG_POOL } from '../database/database.module.js';

@Injectable()
export class ChatbotService {
  constructor(@Inject(PG_POOL) private readonly pool: Pool) {}

  async responderYRegistrar(idEstudiante: number, mensaje: string) {
    const texto = mensaje.toLowerCase();

    const { rows: estRows } = await this.pool.query(
      `SELECT e.nombre_completo, e.interes_principal, e.meta_profesional,
              p.nombre_programa, p.enfoque_base
       FROM estudiantes e
       JOIN programas p ON p.id_programa = e.id_programa
       WHERE e.id_estudiante = $1
       LIMIT 1;`,
      [idEstudiante],
    );

    const perfil = estRows[0];
    let enfoqueRecomendado = 'Ruta interdisciplinaria alineada a tu historial';
    let respuesta =
      'Según tu avance académico y tus competencias actuales, te conviene priorizar una electiva o certificación que potencie tu eje más fuerte y sume un complemento práctico.';

    if (
      texto.includes('dato') ||
      texto.includes('estad') ||
      texto.includes('bi') ||
      texto.includes('finanz') ||
      texto.includes('negocio')
    ) {
      enfoqueRecomendado =
        'Analítica de Datos, Estadística y Toma de Decisiones';
      respuesta = `Para ${perfil?.nombre_programa ?? 'tu programa'}, combinar análisis de datos/estadística con áreas de negocio o gestión te abre caminos en Analítica de Datos, Business Intelligence o consultoría cuantitativa. Revisa en el catálogo las electivas y certificaciones de datos y finanzas para simular su impacto en tu perfil.`;
    } else if (
      texto.includes('red') ||
      texto.includes('telecom') ||
      texto.includes('audio') ||
      texto.includes('video') ||
      texto.includes('comunic') ||
      texto.includes('media')
    ) {
      enfoqueRecomendado = 'Telecomunicaciones, Producción Digital y Medios';
      respuesta = `Integrar redes, infraestructura digital o producción multimedia amplía tu perfil hacia entornos de medios digitales, transmisión y contenidos interactivos. Puedes probar en el simulador cómo cambia tu perfil al sumar cursos o electivas de esta línea.`;
    } else if (
      texto.includes('salud') ||
      texto.includes('clínic') ||
      texto.includes('epidemi') ||
      texto.includes('idioma') ||
      texto.includes('inglés') ||
      texto.includes('traduc')
    ) {
      enfoqueRecomendado =
        'Especialización Aplicada y Perfil Internacional / Gestión';
      respuesta = `Cruzar tu base disciplinar con gestión, analítica aplicada o comunicación bilingüe/técnica fortalece tu perfil para roles especializados y entornos globales. Usa el catálogo para simular qué formación encaja mejor con tu meta (${perfil?.meta_profesional ?? 'proyección profesional'}).`;
    } else if (
      texto.includes('certific') ||
      texto.includes('electiv') ||
      texto.includes('curso')
    ) {
      enfoqueRecomendado = `Complementación de ${perfil?.enfoque_base ?? 'tu perfil'}`;
      respuesta = `Si buscas elegir entre electiva, curso complementario o certificación, prioriza primero las opciones que aún no has cursado y que aporten mayor peso a tus competencias clave. Entra a la pestaña "Catálogo y simulación" para comparar opciones.`;
    }

    await this.pool.query(
      `INSERT INTO recomendaciones_interacciones
         (id_estudiante, canal, consulta_o_contexto, enfoque_recomendado, puntaje_afinidad)
       VALUES ($1, 'chatbot', $2, $3, $4);`,
      [idEstudiante, mensaje.trim(), enfoqueRecomendado, 87.5],
    );

    return { respuesta, enfoqueRecomendado };
  }
}
