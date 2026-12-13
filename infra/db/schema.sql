CREATE TABLE programas (
    id_programa SERIAL PRIMARY KEY,
    codigo_programa VARCHAR(20) UNIQUE NOT NULL,
    nombre_programa VARCHAR(120) NOT NULL,
    facultad VARCHAR(120) NOT NULL,
    total_creditos INT NOT NULL,
    enfoque_base VARCHAR(120) NOT NULL
);

CREATE TABLE competencias (
    id_competencia SERIAL PRIMARY KEY,
    nombre_competencia VARCHAR(100) UNIQUE NOT NULL,
    categoria VARCHAR(50) NOT NULL
);

CREATE TABLE oferta_academica (
    id_oferta SERIAL PRIMARY KEY,
    codigo_oferta VARCHAR(25) UNIQUE NOT NULL,
    nombre VARCHAR(150) NOT NULL,
    tipo_formacion VARCHAR(40) NOT NULL,
    id_programa_origen INT REFERENCES programas(id_programa),
    area_tematica VARCHAR(100) NOT NULL,
    semestre_sugerido INT,
    creditos INT DEFAULT 0,
    horas_certificacion INT DEFAULT 0,
    nivel VARCHAR(30) NOT NULL
);

CREATE TABLE oferta_competencias (
    id_oferta INT REFERENCES oferta_academica(id_oferta) ON DELETE CASCADE,
    id_competencia INT REFERENCES competencias(id_competencia) ON DELETE CASCADE,
    peso_aporte INT NOT NULL CHECK (peso_aporte BETWEEN 1 AND 5),
    PRIMARY KEY (id_oferta, id_competencia)
);

CREATE TABLE estudiantes (
    id_estudiante SERIAL PRIMARY KEY,
    codigo_estudiantil VARCHAR(30) UNIQUE NOT NULL,
    nombre_completo VARCHAR(150) NOT NULL,
    correo_institucional VARCHAR(150) UNIQUE NOT NULL,
    cedula VARCHAR(30) UNIQUE NOT NULL,
    id_programa INT NOT NULL REFERENCES programas(id_programa),
    semestre_actual INT NOT NULL CHECK (semestre_actual BETWEEN 1 AND 12),
    promedio_acumulado NUMERIC(3,2),
    interes_principal VARCHAR(120),
    meta_profesional VARCHAR(180)
);

CREATE TABLE historial_estudiante (
    id_historial SERIAL PRIMARY KEY,
    id_estudiante INT NOT NULL REFERENCES estudiantes(id_estudiante) ON DELETE CASCADE,
    id_oferta INT NOT NULL REFERENCES oferta_academica(id_oferta),
    estado VARCHAR(25) NOT NULL,
    periodo_academico VARCHAR(15) NOT NULL,
    calificacion NUMERIC(3,2),
    UNIQUE (id_estudiante, id_oferta, periodo_academico)
);

CREATE TABLE recomendaciones_interacciones (
    id_interaccion SERIAL PRIMARY KEY,
    id_estudiante INT NOT NULL REFERENCES estudiantes(id_estudiante) ON DELETE CASCADE,
    canal VARCHAR(25) NOT NULL,
    consulta_o_contexto TEXT,
    enfoque_recomendado VARCHAR(120) NOT NULL,
    id_oferta_sugerida INT REFERENCES oferta_academica(id_oferta),
    puntaje_afinidad NUMERIC(5,2),
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);