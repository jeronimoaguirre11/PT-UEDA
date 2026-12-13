export interface Estudiante {
  id_estudiante: number;
  codigo_estudiantil: string;
  nombre_completo: string;
  correo_institucional: string;
  id_programa: number;
  nombre_programa: string;
  enfoque_base: string;
  semestre_actual: number;
  interes_principal?: string;
  meta_profesional?: string;
}

export interface ItemHistorial {
  id_oferta: number;
  codigo_oferta: string;
  nombre: string;
  tipo_formacion: string;
  area_tematica: string;
  creditos: number;
  horas_certificacion: number;
  estado: string;
  periodo_academico: string;
}

export interface CompetenciaAcumulada {
  id_competencia: number;
  nombre_competencia: string;
  categoria: string;
  puntaje_acumulado: number;
}

export interface CompetenciaOferta {
  id_competencia: number;
  nombre_competencia: string;
  categoria: string;
  peso_aporte: number;
}

export interface OfertaCatalogo {
  id_oferta: number;
  codigo_oferta: string;
  nombre: string;
  tipo_formacion: string;
  area_tematica: string;
  semestre_sugerido: number | null;
  creditos: number;
  horas_certificacion: number;
  nivel: string;
  competencias: CompetenciaOferta[];
}
