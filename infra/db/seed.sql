-- ==========================================
-- SEED INICIAL - PROYECTO UEDA
-- 5 Programas, Competencias, Oferta Académica,
-- Estudiantes de prueba, Historial e Interacciones
-- ==========================================

-- 1. PROGRAMAS (5 áreas distintas con proyección)
INSERT INTO programas (codigo_programa, nombre_programa, facultad, total_creditos, enfoque_base)
VALUES
  ('PRG-SIS', 'Ingeniería Informática / Sistemas', 'Ingeniería y Tecnologías', 160, 'Desarrollo, software, arquitectura y datos'),
  ('PRG-ADM', 'Administración / Finanzas', 'Ciencias Económicas y Administrativas', 150, 'Gestión organizacional, finanzas y estrategia'),
  ('PRG-COM', 'Comunicación Social / Audiovisual', 'Comunicación y Artes', 148, 'Narrativa, medios, producción y contenidos'),
  ('PRG-SAL', 'Ciencias de la Salud', 'Ciencias de la Salud', 165, 'Atención clínica, prevención y bienestar'),
  ('PRG-IDI', 'Lenguas Extranjeras / Idiomas', 'Educación y Humanidades', 144, 'Bilingüismo, cultura, traducción y comunicación')
ON CONFLICT (codigo_programa) DO NOTHING;

-- 2. COMPETENCIAS
INSERT INTO competencias (nombre_competencia, categoria)
VALUES
  ('Análisis de Datos', 'Analitica'),
  ('Estadística Aplicada', 'Analitica'),
  ('Desarrollo y Arquitectura', 'Tecnica'),
  ('Redes y Telecomunicaciones', 'Tecnica'),
  ('Finanzas y Negocios', 'Analitica'),
  ('Producción Audiovisual y Medios', 'Comunicativa'),
  ('Gestión y Salud Pública', 'Transversal'),
  ('Comunicación Intercultural y Bilingüe', 'Comunicativa')
ON CONFLICT (nombre_competencia) DO NOTHING;

-- 3. OFERTA ACADÉMICA (obligatorias, electivas, cursos complementarios y certificaciones)
INSERT INTO oferta_academica (
  codigo_oferta, nombre, tipo_formacion, id_programa_origen,
  area_tematica, semestre_sugerido, creditos, horas_certificacion, nivel
)
VALUES
  -- Sistemas
  ('SIS-101', 'Fundamentos de Programación', 'obligatoria_pensum', (SELECT id_programa FROM programas WHERE codigo_programa = 'PRG-SIS'), 'Desarrollo y Software', 1, 4, 0, 'Basico'),
  ('SIS-204', 'Bases de Datos Relacionales', 'obligatoria_pensum', (SELECT id_programa FROM programas WHERE codigo_programa = 'PRG-SIS'), 'Datos e IA', 3, 4, 0, 'Intermedio'),
  ('ELC-DAT-01', 'Electiva: Analítica de Datos y BI', 'electiva', (SELECT id_programa FROM programas WHERE codigo_programa = 'PRG-SIS'), 'Datos e IA', 6, 3, 0, 'Intermedio'),
  ('CRT-EST-01', 'Certificación: Estadística Aplicada a Negocios', 'certificacion', NULL, 'Estadística y Finanzas', 6, 0, 40, 'Intermedio'),

  -- Administración / Finanzas
  ('ADM-102', 'Contabilidad y Finanzas Básicas', 'obligatoria_pensum', (SELECT id_programa FROM programas WHERE codigo_programa = 'PRG-ADM'), 'Finanzas y Negocios', 2, 4, 0, 'Basico'),
  ('ELC-FIN-02', 'Electiva: Modelación Financiera y Datos', 'electiva', (SELECT id_programa FROM programas WHERE codigo_programa = 'PRG-ADM'), 'Finanzas y Negocios', 6, 3, 0, 'Intermedio'),
  ('CRS-DAT-02', 'Curso: Power BI para Toma de Decisiones', 'curso_complementario', NULL, 'Datos e IA', 5, 0, 24, 'Basico'),

  -- Comunicación Social / Audiovisual
  ('COM-101', 'Narrativa y Lenguaje Audiovisual', 'obligatoria_pensum', (SELECT id_programa FROM programas WHERE codigo_programa = 'PRG-COM'), 'Audiovisual', 2, 3, 0, 'Basico'),
  ('ELC-RED-01', 'Electiva: Sistemas de Transmisión y Redes', 'electiva', (SELECT id_programa FROM programas WHERE codigo_programa = 'PRG-COM'), 'Redes y Telecomunicaciones', 6, 3, 0, 'Intermedio'),
  ('CRS-AV-01', 'Curso: Producción y Postproducción Multimedia', 'curso_complementario', (SELECT id_programa FROM programas WHERE codigo_programa = 'PRG-COM'), 'Audiovisual', 5, 0, 32, 'Intermedio'),

  -- Ciencias de la Salud
  ('SAL-101', 'Salud Pública y Epidemiología Básica', 'obligatoria_pensum', (SELECT id_programa FROM programas WHERE codigo_programa = 'PRG-SAL'), 'Salud y Gestión', 3, 4, 0, 'Basico'),
  ('ELC-SAL-01', 'Electiva: Gestión y Analítica en Salud', 'electiva', (SELECT id_programa FROM programas WHERE codigo_programa = 'PRG-SAL'), 'Salud y Gestión', 7, 3, 0, 'Intermedio'),
  ('CRT-SAL-01', 'Certificación: Indicadores Clínicos y Datos', 'certificacion', NULL, 'Datos e IA', 7, 0, 36, 'Intermedio'),

  -- Lenguas Extranjeras / Idiomas
  ('IDI-101', 'Fonética y Comunicación Bilingüe', 'obligatoria_pensum', (SELECT id_programa FROM programas WHERE codigo_programa = 'PRG-IDI'), 'Idiomas y Comunicación', 2, 4, 0, 'Basico'),
  ('ELC-IDI-01', 'Electiva: Traducción Técnica y Localización Digital', 'electiva', (SELECT id_programa FROM programas WHERE codigo_programa = 'PRG-IDI'), 'Tecnología y Traducción', 6, 3, 0, 'Intermedio'),
  ('CRS-NEG-01', 'Curso: Comunicación Corporativa Global', 'curso_complementario', NULL, 'Finanzas y Negocios', 6, 0, 28, 'Basico')
ON CONFLICT (codigo_oferta) DO NOTHING;

-- 4. RELACIÓN OFERTA <-> COMPETENCIAS
INSERT INTO oferta_competencias (id_oferta, id_competencia, peso_aporte)
VALUES
  ((SELECT id_oferta FROM oferta_academica WHERE codigo_oferta = 'SIS-101'), (SELECT id_competencia FROM competencias WHERE nombre_competencia = 'Desarrollo y Arquitectura'), 4),
  ((SELECT id_oferta FROM oferta_academica WHERE codigo_oferta = 'SIS-204'), (SELECT id_competencia FROM competencias WHERE nombre_competencia = 'Análisis de Datos'), 4),
  ((SELECT id_oferta FROM oferta_academica WHERE codigo_oferta = 'SIS-204'), (SELECT id_competencia FROM competencias WHERE nombre_competencia = 'Desarrollo y Arquitectura'), 3),
  ((SELECT id_oferta FROM oferta_academica WHERE codigo_oferta = 'ELC-DAT-01'), (SELECT id_competencia FROM competencias WHERE nombre_competencia = 'Análisis de Datos'), 5),
  ((SELECT id_oferta FROM oferta_academica WHERE codigo_oferta = 'ELC-DAT-01'), (SELECT id_competencia FROM competencias WHERE nombre_competencia = 'Estadística Aplicada'), 4),
  ((SELECT id_oferta FROM oferta_academica WHERE codigo_oferta = 'CRT-EST-01'), (SELECT id_competencia FROM competencias WHERE nombre_competencia = 'Estadística Aplicada'), 5),
  ((SELECT id_oferta FROM oferta_academica WHERE codigo_oferta = 'CRT-EST-01'), (SELECT id_competencia FROM competencias WHERE nombre_competencia = 'Finanzas y Negocios'), 3),

  ((SELECT id_oferta FROM oferta_academica WHERE codigo_oferta = 'ADM-102'), (SELECT id_competencia FROM competencias WHERE nombre_competencia = 'Finanzas y Negocios'), 4),
  ((SELECT id_oferta FROM oferta_academica WHERE codigo_oferta = 'ELC-FIN-02'), (SELECT id_competencia FROM competencias WHERE nombre_competencia = 'Finanzas y Negocios'), 5),
  ((SELECT id_oferta FROM oferta_academica WHERE codigo_oferta = 'ELC-FIN-02'), (SELECT id_competencia FROM competencias WHERE nombre_competencia = 'Análisis de Datos'), 3),
  ((SELECT id_oferta FROM oferta_academica WHERE codigo_oferta = 'CRS-DAT-02'), (SELECT id_competencia FROM competencias WHERE nombre_competencia = 'Análisis de Datos'), 4),

  ((SELECT id_oferta FROM oferta_academica WHERE codigo_oferta = 'COM-101'), (SELECT id_competencia FROM competencias WHERE nombre_competencia = 'Producción Audiovisual y Medios'), 4),
  ((SELECT id_oferta FROM oferta_academica WHERE codigo_oferta = 'ELC-RED-01'), (SELECT id_competencia FROM competencias WHERE nombre_competencia = 'Redes y Telecomunicaciones'), 5),
  ((SELECT id_oferta FROM oferta_academica WHERE codigo_oferta = 'CRS-AV-01'), (SELECT id_competencia FROM competencias WHERE nombre_competencia = 'Producción Audiovisual y Medios'), 4),
  ((SELECT id_oferta FROM oferta_academica WHERE codigo_oferta = 'CRS-AV-01'), (SELECT id_competencia FROM competencias WHERE nombre_competencia = 'Redes y Telecomunicaciones'), 2),

  ((SELECT id_oferta FROM oferta_academica WHERE codigo_oferta = 'SAL-101'), (SELECT id_competencia FROM competencias WHERE nombre_competencia = 'Gestión y Salud Pública'), 4),
  ((SELECT id_oferta FROM oferta_academica WHERE codigo_oferta = 'ELC-SAL-01'), (SELECT id_competencia FROM competencias WHERE nombre_competencia = 'Gestión y Salud Pública'), 4),
  ((SELECT id_oferta FROM oferta_academica WHERE codigo_oferta = 'ELC-SAL-01'), (SELECT id_competencia FROM competencias WHERE nombre_competencia = 'Análisis de Datos'), 3),
  ((SELECT id_oferta FROM oferta_academica WHERE codigo_oferta = 'CRT-SAL-01'), (SELECT id_competencia FROM competencias WHERE nombre_competencia = 'Análisis de Datos'), 4),
  ((SELECT id_oferta FROM oferta_academica WHERE codigo_oferta = 'CRT-SAL-01'), (SELECT id_competencia FROM competencias WHERE nombre_competencia = 'Estadística Aplicada'), 4),

  ((SELECT id_oferta FROM oferta_academica WHERE codigo_oferta = 'IDI-101'), (SELECT id_competencia FROM competencias WHERE nombre_competencia = 'Comunicación Intercultural y Bilingüe'), 4),
  ((SELECT id_oferta FROM oferta_academica WHERE codigo_oferta = 'ELC-IDI-01'), (SELECT id_competencia FROM competencias WHERE nombre_competencia = 'Comunicación Intercultural y Bilingüe'), 4),
  ((SELECT id_oferta FROM oferta_academica WHERE codigo_oferta = 'ELC-IDI-01'), (SELECT id_competencia FROM competencias WHERE nombre_competencia = 'Desarrollo y Arquitectura'), 2),
  ((SELECT id_oferta FROM oferta_academica WHERE codigo_oferta = 'CRS-NEG-01'), (SELECT id_competencia FROM competencias WHERE nombre_competencia = 'Finanzas y Negocios'), 3),
  ((SELECT id_oferta FROM oferta_academica WHERE codigo_oferta = 'CRS-NEG-01'), (SELECT id_competencia FROM competencias WHERE nombre_competencia = 'Comunicación Intercultural y Bilingüe'), 3)
ON CONFLICT (id_oferta, id_competencia) DO NOTHING;

-- 5. ESTUDIANTES DE PRUEBA (uno por programa)
INSERT INTO estudiantes (
  codigo_estudiantil, nombre_completo, correo_institucional, cedula,
  id_programa, semestre_actual, promedio_acumulado, interes_principal, meta_profesional
)
VALUES
  ('EST-2026-001', 'Valentina Restrepo Gómez', 'valentina.restrepo@ueda.edu.co', '10010001',
   (SELECT id_programa FROM programas WHERE codigo_programa = 'PRG-SIS'), 7, 4.25,
   'Analítica de datos aplicada a negocios', 'Data Analyst / BI Engineer'),

  ('EST-2026-002', 'Mateo Castaño Vélez', 'mateo.castano@ueda.edu.co', '10010002',
   (SELECT id_programa FROM programas WHERE codigo_programa = 'PRG-ADM'), 6, 4.10,
   'Finanzas cuantitativas y tableros ejecutivos', 'Analista Financiero con enfoque en datos'),

  ('EST-2026-003', 'Camila Montoya Ortiz', 'camila.montoya@ueda.edu.co', '10010003',
   (SELECT id_programa FROM programas WHERE codigo_programa = 'PRG-COM'), 7, 4.30,
   'Infraestructura multimedia y transmisión digital', 'Especialista en medios y telecomunicaciones'),

  ('EST-2026-004', 'Sebastián Tobón Marín', 'sebastian.tobon@ueda.edu.co', '10010004',
   (SELECT id_programa FROM programas WHERE codigo_programa = 'PRG-SAL'), 8, 4.15,
   'Gestión hospitalaria y epidemiología basada en datos', 'Gestor de información en salud'),

  ('EST-2026-005', 'Laura Zapata Correa', 'laura.zapata@ueda.edu.co', '10010005',
   (SELECT id_programa FROM programas WHERE codigo_programa = 'PRG-IDI'), 6, 4.40,
   'Traducción tecnológica y entornos internacionales', 'Language & Global Operations Specialist')
ON CONFLICT (codigo_estudiantil) DO NOTHING;

-- 6. HISTORIAL ESTUDIANTIL
INSERT INTO historial_estudiante (
  id_estudiante, id_oferta, estado, periodo_academico, calificacion
)
VALUES
  -- Valentina (Sistemas -> cruzando con finanzas y analítica)
  ((SELECT id_estudiante FROM estudiantes WHERE codigo_estudiantil = 'EST-2026-001'),
   (SELECT id_oferta FROM oferta_academica WHERE codigo_oferta = 'SIS-101'), 'aprobado', '2023-1', 4.40),
  ((SELECT id_estudiante FROM estudiantes WHERE codigo_estudiantil = 'EST-2026-001'),
   (SELECT id_oferta FROM oferta_academica WHERE codigo_oferta = 'SIS-204'), 'aprobado', '2024-1', 4.30),
  ((SELECT id_estudiante FROM estudiantes WHERE codigo_estudiantil = 'EST-2026-001'),
   (SELECT id_oferta FROM oferta_academica WHERE codigo_oferta = 'ELC-DAT-01'), 'cursando', '2026-1', NULL),
  ((SELECT id_estudiante FROM estudiantes WHERE codigo_estudiantil = 'EST-2026-001'),
   (SELECT id_oferta FROM oferta_academica WHERE codigo_oferta = 'CRS-NEG-01'), 'aprobado', '2025-2', 4.20),

  -- Mateo (Administración/Finanzas -> cruzando con datos)
  ((SELECT id_estudiante FROM estudiantes WHERE codigo_estudiantil = 'EST-2026-002'),
   (SELECT id_oferta FROM oferta_academica WHERE codigo_oferta = 'ADM-102'), 'aprobado', '2023-2', 4.00),
  ((SELECT id_estudiante FROM estudiantes WHERE codigo_estudiantil = 'EST-2026-002'),
   (SELECT id_oferta FROM oferta_academica WHERE codigo_oferta = 'CRS-DAT-02'), 'aprobado', '2025-2', 4.30),
  ((SELECT id_estudiante FROM estudiantes WHERE codigo_estudiantil = 'EST-2026-002'),
   (SELECT id_oferta FROM oferta_academica WHERE codigo_oferta = 'ELC-FIN-02'), 'cursando', '2026-1', NULL),

  -- Camila (Comunicación -> cruzando con redes/telecomunicaciones)
  ((SELECT id_estudiante FROM estudiantes WHERE codigo_estudiantil = 'EST-2026-003'),
   (SELECT id_oferta FROM oferta_academica WHERE codigo_oferta = 'COM-101'), 'aprobado', '2023-1', 4.50),
  ((SELECT id_estudiante FROM estudiantes WHERE codigo_estudiantil = 'EST-2026-003'),
   (SELECT id_oferta FROM oferta_academica WHERE codigo_oferta = 'CRS-AV-01'), 'aprobado', '2025-1', 4.20),
  ((SELECT id_estudiante FROM estudiantes WHERE codigo_estudiantil = 'EST-2026-003'),
   (SELECT id_oferta FROM oferta_academica WHERE codigo_oferta = 'ELC-RED-01'), 'cursando', '2026-1', NULL),

  -- Sebastián (Salud -> cruzando con datos/estadística)
  ((SELECT id_estudiante FROM estudiantes WHERE codigo_estudiantil = 'EST-2026-004'),
   (SELECT id_oferta FROM oferta_academica WHERE codigo_oferta = 'SAL-101'), 'aprobado', '2023-2', 4.10),
  ((SELECT id_estudiante FROM estudiantes WHERE codigo_estudiantil = 'EST-2026-004'),
   (SELECT id_oferta FROM oferta_academica WHERE codigo_oferta = 'ELC-SAL-01'), 'aprobado', '2025-2', 4.20),
  ((SELECT id_estudiante FROM estudiantes WHERE codigo_estudiantil = 'EST-2026-004'),
   (SELECT id_oferta FROM oferta_academica WHERE codigo_oferta = 'CRT-SAL-01'), 'cursando', '2026-1', NULL),

  -- Laura (Idiomas -> cruzando con negocios y tecnología)
  ((SELECT id_estudiante FROM estudiantes WHERE codigo_estudiantil = 'EST-2026-005'),
   (SELECT id_oferta FROM oferta_academica WHERE codigo_oferta = 'IDI-101'), 'aprobado', '2023-2', 4.50),
  ((SELECT id_estudiante FROM estudiantes WHERE codigo_estudiantil = 'EST-2026-005'),
   (SELECT id_oferta FROM oferta_academica WHERE codigo_oferta = 'ELC-IDI-01'), 'aprobado', '2025-2', 4.40),
  ((SELECT id_estudiante FROM estudiantes WHERE codigo_estudiantil = 'EST-2026-005'),
   (SELECT id_oferta FROM oferta_academica WHERE codigo_oferta = 'CRS-NEG-01'), 'cursando', '2026-1', NULL)
ON CONFLICT (id_estudiante, id_oferta, periodo_academico) DO NOTHING;

-- 7. INTERACCIONES / RECOMENDACIONES INICIALES PARA ANALÍTICA
INSERT INTO recomendaciones_interacciones (
  id_estudiante, canal, consulta_o_contexto, enfoque_recomendado, id_oferta_sugerida, puntaje_afinidad
)
VALUES
  ((SELECT id_estudiante FROM estudiantes WHERE codigo_estudiantil = 'EST-2026-001'),
   'dashboard', 'Carga inicial de trayectoria y perfil interdisciplinario',
   'Analítica de Datos y FinTech',
   (SELECT id_oferta FROM oferta_academica WHERE codigo_oferta = 'CRT-EST-01'), 91.50),

  ((SELECT id_estudiante FROM estudiantes WHERE codigo_estudiantil = 'EST-2026-003'),
   'chatbot', '¿Qué electivas o cursos refuerzan mi perfil audiovisual con infraestructura?',
   'Telecomunicaciones y Medios Digitales',
   (SELECT id_oferta FROM oferta_academica WHERE codigo_oferta = 'ELC-RED-01'), 88.00);