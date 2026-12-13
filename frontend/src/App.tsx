import { useState, type FormEvent } from "react";
import type {
  Estudiante,
  ItemHistorial,
  CompetenciaAcumulada,
  OfertaCatalogo,
} from "./types";
import {
  loginEstudiante,
  getTrayectoria,
  getCatalogo,
  enviarConsultaChat,
} from "./api/client";

type VistaActiva = "trayectoria" | "catalogo";

const N8N_CHAT_URL =
  import.meta.env.VITE_N8N_CHAT_URL || "http://localhost:5678";

export default function App() {
  const [correo, setCorreo] = useState("");
  const [cedula, setCedula] = useState("");
  const [estudiante, setEstudiante] = useState<Estudiante | null>(null);
  const [trayectoria, setTrayectoria] = useState<{
    historial: ItemHistorial[];
    competencias: CompetenciaAcumulada[];
  }>({ historial: [], competencias: [] });
  const [catalogo, setCatalogo] = useState<OfertaCatalogo[]>([]);
  const [vista, setVista] = useState<VistaActiva>("trayectoria");
  const [filtroTipo, setFiltroTipo] = useState<string>("todos");
  const [ofertaSimulada, setOfertaSimulada] = useState<OfertaCatalogo | null>(
    null,
  );

  const [mensajeChat, setMensajeChat] = useState("");
  const [respuestaChat, setRespuestaChat] = useState("");
  const [enfoqueSugerido, setEnfoqueSugerido] = useState("");
  const [cargandoLogin, setCargandoLogin] = useState(false);
  const [cargandoChat, setCargandoChat] = useState(false);
  const [error, setError] = useState("");
  const [avisoCatalogo, setAvisoCatalogo] = useState("");

  const cargarDatosEstudiante = async (idEstudiante: number) => {
    setAvisoCatalogo("");
    const tray = await getTrayectoria(idEstudiante);
    setTrayectoria({
      historial: Array.isArray(tray?.historial) ? tray.historial : [],
      competencias: Array.isArray(tray?.competencias) ? tray.competencias : [],
    });

    try {
      const cat = await getCatalogo();
      setCatalogo(Array.isArray(cat) ? cat : []);
    } catch {
      setCatalogo([]);
      setAvisoCatalogo(
        "Asegúrate de tener levantado GET /trayectoria/catalogo en el backend para ver el catálogo completo.",
      );
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setCargandoLogin(true);
    try {
      const data = await loginEstudiante(correo, cedula);
      setEstudiante(data.estudiante);
      await cargarDatosEstudiante(data.estudiante.id_estudiante);
      setOfertaSimulada(null);
      setRespuestaChat("");
      setEnfoqueSugerido("");
      setVista("trayectoria");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error al iniciar sesión");
    } finally {
      setCargandoLogin(false);
    }
  };

  const handleChat = async (e: FormEvent) => {
    e.preventDefault();
    if (!estudiante || !mensajeChat.trim()) return;
    setError("");
    setCargandoChat(true);
    try {
      const res = await enviarConsultaChat(
        estudiante.id_estudiante,
        mensajeChat,
      );
      setRespuestaChat(res.respuesta);
      setEnfoqueSugerido(res.enfoqueRecomendado ?? "");
      setMensajeChat("");
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Error al consultar el asistente",
      );
    } finally {
      setCargandoChat(false);
    }
  };

  const handleLogout = () => {
    setEstudiante(null);
    setTrayectoria({ historial: [], competencias: [] });
    setCatalogo([]);
    setOfertaSimulada(null);
    setRespuestaChat("");
    setEnfoqueSugerido("");
    setAvisoCatalogo("");
    setError("");
  };

  const abrirAgenteN8n = () => {
    if (!estudiante) return;
    const params = new URLSearchParams({
      estudiante: estudiante.nombre_completo,
      programa: estudiante.nombre_programa,
      semestre: String(estudiante.semestre_actual),
    });
    const separador = N8N_CHAT_URL.includes("?") ? "&" : "?";
    window.open(
      `${N8N_CHAT_URL}${separador}${params.toString()}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  const competenciasProyectadas = ofertaSimulada
    ? (() => {
        const mapa = new Map<
          string,
          {
            nombre: string;
            categoria: string;
            actual: number;
            proyectado: number;
          }
        >();

        for (const c of trayectoria.competencias) {
          const val = Number(c.puntaje_acumulado) || 0;
          mapa.set(c.nombre_competencia, {
            nombre: c.nombre_competencia,
            categoria: c.categoria,
            actual: val,
            proyectado: val,
          });
        }

        for (const oc of ofertaSimulada.competencias || []) {
          const prev = mapa.get(oc.nombre_competencia);
          const aporte = Number(oc.peso_aporte) || 0;
          if (prev) {
            prev.proyectado += aporte;
          } else {
            mapa.set(oc.nombre_competencia, {
              nombre: oc.nombre_competencia,
              categoria: oc.categoria,
              actual: 0,
              proyectado: aporte,
            });
          }
        }

        return Array.from(mapa.values()).sort(
          (a, b) => b.proyectado - a.proyectado,
        );
      })()
    : [];

  const maxPuntaje = Math.max(
    1,
    ...trayectoria.competencias.map((c) => Number(c.puntaje_acumulado) || 0),
    ...competenciasProyectadas.map((c) => c.proyectado),
  );

  const totalCreditosHistorial = trayectoria.historial.reduce(
    (acc, item) => acc + (Number(item.creditos) || 0),
    0,
  );
  const totalHorasCert = trayectoria.historial.reduce(
    (acc, item) => acc + (Number(item.horas_certificacion) || 0),
    0,
  );

  const ofertasFiltradas =
    filtroTipo === "todos"
      ? catalogo
      : catalogo.filter((item) => item.tipo_formacion === filtroTipo);

  if (!estudiante) {
    return (
      <div style={styles.loginFullScreen}>
        <section style={styles.loginLeftPanel}>
          <span style={styles.topTag}>
            UNIDAD DE ESTRATEGIA DEL DATO Y ANALÍTICA
          </span>
          <h1 style={styles.loginHeroTitle}>Trayectoria Académica · UEDA</h1>
          <p style={styles.loginHeroDesc}>
            Analiza tu avance formativo, competencias acumuladas, oferta de
            electivas y certificaciones, y simula hacia dónde se orienta tu
            perfil profesional.
          </p>
          <div style={styles.loginHighlights}>
            <div style={styles.loginHighlightItem}>
              <strong>5 programas</strong>
              <span>
                Sistemas, Administración/Finanzas, Comunicación, Salud e Idiomas
              </span>
            </div>
            <div style={styles.loginHighlightItem}>
              <strong>Simulador de ruta</strong>
              <span>
                Proyecta competencias al matricular electivas o certificaciones
              </span>
            </div>
          </div>
        </section>

        <main style={styles.loginRightPanel}>
          <div style={styles.loginBox}>
            <span style={styles.badgeInstitucional}>Acceso Estudiantil</span>
            <h2 style={styles.loginTitle}>Iniciar sesión</h2>
            <p style={styles.subtitle}>
              Ingresa con tu correo institucional y número de cédula registrados
              en el portal.
            </p>

            <form onSubmit={handleLogin} style={styles.formStack}>
              <label style={styles.label}>
                Correo institucional
                <input
                  type="email"
                  placeholder="valentina.restrepo@ueda.edu.co"
                  value={correo}
                  onChange={(e) => setCorreo(e.target.value)}
                  required
                  style={styles.input}
                />
              </label>

              <label style={styles.label}>
                Número de cédula
                <input
                  type="text"
                  placeholder="Ej. 10010001"
                  value={cedula}
                  onChange={(e) => setCedula(e.target.value)}
                  required
                  style={styles.input}
                />
              </label>

              <button
                type="submit"
                disabled={cargandoLogin}
                style={styles.primaryBtn}
              >
                {cargandoLogin ? "Validando acceso..." : "Ingresar al portal"}
              </button>
            </form>

            {error && <p style={styles.errorText}>{error}</p>}
          </div>
        </main>
      </div>
    );
  }

  return (
    <div style={styles.pageBg}>
      <header style={styles.topBar}>
        <div style={styles.topBarInner}>
          <div>
            <span style={styles.topTag}>PORTAL ESTUDIANTIL · UEDA</span>
            <h1 style={styles.topTitle}>{estudiante.nombre_completo}</h1>
            <p style={styles.topMeta}>
              {estudiante.nombre_programa} · Semestre{" "}
              {estudiante.semestre_actual} · Código{" "}
              {estudiante.codigo_estudiantil}
            </p>
          </div>

          <div style={styles.headerRight}>
            <nav style={styles.navGroup}>
              <button
                type="button"
                onClick={() => setVista("trayectoria")}
                style={
                  vista === "trayectoria" ? styles.navActive : styles.navBtn
                }
              >
                Mi trayectoria
              </button>
              <button
                type="button"
                onClick={() => setVista("catalogo")}
                style={vista === "catalogo" ? styles.navActive : styles.navBtn}
              >
                Catálogo y simulación ({catalogo.length})
              </button>
            </nav>

            <button
              type="button"
              onClick={handleLogout}
              style={styles.secondaryBtn}
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      </header>

      <main style={styles.dashboardMain}>
        {avisoCatalogo && <div style={styles.warnBanner}>{avisoCatalogo}</div>}

        {vista === "trayectoria" ? (
          <>
            <section style={styles.card}>
              <div style={styles.sectionHeaderRow}>
                <h2 style={styles.sectionTitle}>
                  Perfil, proyección y resumen de avance
                </h2>
                <div style={styles.kpiRow}>
                  <span style={styles.kpiChip}>
                    {trayectoria.historial.length} registros académicos
                  </span>
                  <span style={styles.kpiChip}>
                    {totalCreditosHistorial} créditos
                  </span>
                  <span style={styles.kpiChip}>
                    {totalHorasCert} h formación/cert.
                  </span>
                </div>
              </div>

              <div style={styles.metaGrid}>
                {estudiante.interes_principal && (
                  <div style={styles.infoBox}>
                    <span style={styles.microLabel}>Interés declarado</span>
                    <p style={styles.metaValue}>
                      {estudiante.interes_principal}
                    </p>
                  </div>
                )}
                {estudiante.meta_profesional && (
                  <div style={styles.infoBox}>
                    <span style={styles.microLabel}>Meta profesional</span>
                    <p style={styles.metaValue}>
                      {estudiante.meta_profesional}
                    </p>
                  </div>
                )}
                <div style={styles.infoBox}>
                  <span style={styles.microLabel}>
                    Enfoque base del programa
                  </span>
                  <p style={styles.metaValue}>{estudiante.enfoque_base}</p>
                </div>
              </div>
            </section>

            <div style={styles.twoColGrid}>
              <section style={styles.card}>
                <h2 style={styles.sectionTitle}>Competencias acumuladas</h2>
                {trayectoria.competencias.length === 0 ? (
                  <p style={styles.mutedText}>
                    Aún no hay competencias registradas en tu historial aprobado
                    o en curso.
                  </p>
                ) : (
                  <div style={styles.compList}>
                    {trayectoria.competencias.map((comp) => {
                      const pct = Math.min(
                        100,
                        Math.round(
                          ((Number(comp.puntaje_acumulado) || 0) / maxPuntaje) *
                            100,
                        ),
                      );
                      return (
                        <div key={comp.id_competencia} style={styles.compItem}>
                          <div style={styles.compHeader}>
                            <div>
                              <strong style={styles.compName}>
                                {comp.nombre_competencia}
                              </strong>
                              <span style={styles.compCat}>
                                {" "}
                                · {comp.categoria}
                              </span>
                            </div>
                            <span style={styles.scorePill}>
                              {comp.puntaje_acumulado} pts
                            </span>
                          </div>
                          <div style={styles.progressTrack}>
                            <div
                              style={{
                                ...styles.progressFill,
                                width: `${pct}%`,
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              <section style={styles.card}>
                <div style={styles.sectionHeaderRow}>
                  <h2 style={styles.sectionTitle}>
                    Asistente de orientación académica
                  </h2>
                  <button
                    type="button"
                    onClick={abrirAgenteN8n}
                    style={styles.n8nBtn}
                  >
                    Abrir chat en n8n / Gemini ↗
                  </button>
                </div>

                <p style={styles.mutedText}>
                  Consulta rutas según tus intereses o abre el agente en n8n
                  conectado a Gemini.
                </p>

                <form onSubmit={handleChat} style={styles.chatForm}>
                  <input
                    type="text"
                    placeholder="Ej. ¿Qué electiva o certificación me conviene según mi trayectoria?"
                    value={mensajeChat}
                    onChange={(e) => setMensajeChat(e.target.value)}
                    style={styles.input}
                  />
                  <button
                    type="submit"
                    disabled={cargandoChat}
                    style={styles.primaryBtnInline}
                  >
                    {cargandoChat ? "Enviando..." : "Consultar"}
                  </button>
                </form>

                {enfoqueSugerido && (
                  <div style={styles.enfoqueBox}>
                    <strong>Enfoque sugerido:</strong> {enfoqueSugerido}
                  </div>
                )}
                {respuestaChat && (
                  <p style={styles.chatResponse}>{respuestaChat}</p>
                )}
                {error && <p style={styles.errorText}>{error}</p>}
              </section>
            </div>

            <section style={styles.card}>
              <h2 style={styles.sectionTitle}>
                Cursos, electivas y certificaciones
              </h2>
              {trayectoria.historial.length === 0 ? (
                <p style={styles.mutedText}>
                  No hay registros académicos asociados a este estudiante.
                </p>
              ) : (
                <div style={styles.tableWrap}>
                  <table style={styles.table}>
                    <thead>
                      <tr>
                        <th style={styles.th}>Código</th>
                        <th style={styles.th}>Formación</th>
                        <th style={styles.th}>Tipo</th>
                        <th style={styles.th}>Área temática</th>
                        <th style={styles.th}>Créditos / Horas</th>
                        <th style={styles.th}>Periodo</th>
                        <th style={styles.th}>Estado</th>
                      </tr>
                    </thead>
                    <tbody>
                      {trayectoria.historial.map((item) => (
                        <tr key={`${item.id_oferta}-${item.periodo_academico}`}>
                          <td style={styles.td}>{item.codigo_oferta}</td>
                          <td style={{ ...styles.td, fontWeight: 600 }}>
                            {item.nombre}
                          </td>
                          <td style={styles.td}>{item.tipo_formacion}</td>
                          <td style={styles.td}>{item.area_tematica}</td>
                          <td style={styles.td}>
                            {item.creditos > 0
                              ? `${item.creditos} cr`
                              : `${item.horas_certificacion} h`}
                          </td>
                          <td style={styles.td}>{item.periodo_academico}</td>
                          <td style={styles.td}>
                            <span style={styles.statusBadge}>
                              {item.estado}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        ) : (
          <div style={styles.catalogGridLayout}>
            <section style={styles.card}>
              <div style={styles.sectionHeaderRow}>
                <div>
                  <h2 style={styles.sectionTitle}>
                    Catálogo de formación (electivas, cursos y certificaciones)
                  </h2>
                  <p style={styles.mutedText}>
                    Selecciona cualquier opción para simular hacia dónde se
                    orienta tu perfil si la matriculas.
                  </p>
                </div>
                <div style={styles.filterRow}>
                  {[
                    "todos",
                    "electiva",
                    "curso_complementario",
                    "certificacion",
                  ].map((tipo) => (
                    <button
                      key={tipo}
                      type="button"
                      onClick={() => setFiltroTipo(tipo)}
                      style={
                        filtroTipo === tipo
                          ? styles.filterActive
                          : styles.filterBtn
                      }
                    >
                      {tipo === "todos" ? "Todos" : tipo.replace("_", " ")}
                    </button>
                  ))}
                </div>
              </div>

              {ofertasFiltradas.length === 0 ? (
                <p style={{ ...styles.mutedText, marginTop: 12 }}>
                  No hay elementos para mostrar en este filtro.
                </p>
              ) : (
                <div style={styles.offersGrid}>
                  {ofertasFiltradas.map((oferta) => {
                    const activa =
                      ofertaSimulada?.id_oferta === oferta.id_oferta;
                    return (
                      <article
                        key={oferta.id_oferta}
                        style={{
                          ...styles.offerCard,
                          borderColor: activa ? "#1b4965" : "#dfe5ef",
                          backgroundColor: activa ? "#f4f9fd" : "#ffffff",
                        }}
                      >
                        <div style={styles.offerTop}>
                          <span style={styles.codeBadge}>
                            {oferta.codigo_oferta}
                          </span>
                          <span style={styles.typeBadge}>
                            {oferta.tipo_formacion}
                          </span>
                        </div>
                        <h3 style={styles.offerTitle}>{oferta.nombre}</h3>
                        <p style={styles.offerSub}>
                          Área: <strong>{oferta.area_tematica}</strong> · Nivel:{" "}
                          {oferta.nivel}
                        </p>
                        <p style={styles.offerSub}>
                          {oferta.creditos > 0
                            ? `${oferta.creditos} créditos`
                            : `${oferta.horas_certificacion} horas`}
                        </p>
                        <div style={styles.chipsWrap}>
                          {(oferta.competencias || []).map((c) => (
                            <span
                              key={c.id_competencia}
                              style={styles.compChip}
                            >
                              +{c.peso_aporte} {c.nombre_competencia}
                            </span>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => setOfertaSimulada(oferta)}
                          style={styles.simBtn}
                        >
                          {activa ? "Simulando matrícula" : "Simular matrícula"}
                        </button>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>

            <section style={styles.card}>
              <h2 style={styles.sectionTitle}>
                Simulador de orientación de perfil
              </h2>
              {!ofertaSimulada ? (
                <p style={styles.mutedText}>
                  Elige una electiva, curso complementario o certificación del
                  catálogo para ver cómo se proyectan tus competencias y hacia
                  qué enfoque profesional te acerca.
                </p>
              ) : (
                <div>
                  <div style={styles.simCard}>
                    <span style={styles.microLabel}>
                      PROYECCIÓN AL MATRICULAR
                    </span>
                    <h3 style={styles.simTitle}>{ofertaSimulada.nombre}</h3>
                    <p style={styles.simDesc}>
                      Con esta formación en{" "}
                      <strong>{ofertaSimulada.area_tematica}</strong>, refuerzas{" "}
                      <strong>
                        {ofertaSimulada.competencias[0]?.nombre_competencia ||
                          ofertaSimulada.area_tematica}
                      </strong>{" "}
                      y orientas tu perfil hacia rutas afines a{" "}
                      <strong>{ofertaSimulada.area_tematica}</strong>, sumándose
                      a tu base en <strong>{estudiante.enfoque_base}</strong>.
                    </p>
                  </div>

                  <div style={styles.compList}>
                    {competenciasProyectadas.map((item) => {
                      const delta = item.proyectado - item.actual;
                      const pct = Math.min(
                        100,
                        Math.round((item.proyectado / maxPuntaje) * 100),
                      );
                      return (
                        <div key={item.nombre} style={styles.compItem}>
                          <div style={styles.compHeader}>
                            <div>
                              <strong style={styles.compName}>
                                {item.nombre}
                              </strong>
                              <span style={styles.compCat}>
                                {" "}
                                · {item.categoria}
                              </span>
                            </div>
                            <span style={styles.scorePill}>
                              {item.actual} → {item.proyectado} pts
                              {delta > 0 ? ` (+${delta})` : ""}
                            </span>
                          </div>
                          <div style={styles.progressTrack}>
                            <div
                              style={{
                                ...styles.progressFill,
                                width: `${pct}%`,
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  pageBg: {
    width: "100%",
    minHeight: "100vh",
    backgroundColor: "#eef2f7",
    color: "#162032",
    fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif",
  },
  loginCard: {
    maxWidth: 460,
    margin: "0 auto",
    padding: "2.25rem",
    position: "relative",
    top: "4rem",
    backgroundColor: "#ffffff",
    borderRadius: 12,
    border: "1px solid #d5dfec",
    boxShadow: "0 12px 30px rgba(16, 37, 66, 0.08)",
  },
  badgeInstitucional: {
    display: "inline-block",
    fontSize: 12,
    fontWeight: 700,
    color: "#102542",
    backgroundColor: "#dbeafe",
    padding: "4px 10px",
    borderRadius: 999,
    marginBottom: 12,
  },
  loginTitle: {
    margin: "0 0 8px",
    fontSize: 26,
    lineHeight: 1.2,
    color: "#102542",
  },
  subtitle: {
    margin: "0 0 20px",
    fontSize: 14,
    lineHeight: 1.5,
    color: "#475569",
  },
  formStack: {
    display: "flex",
    flexDirection: "column",
    gap: 14,
  },
  label: {
    display: "flex",
    flexDirection: "column",
    gap: 6,
    fontSize: 13,
    fontWeight: 600,
    color: "#1e293b",
  },
  input: {
    flex: 1,
    padding: "10px 12px",
    fontSize: 14,
    borderRadius: 8,
    border: "1px solid #cbd5e1",
    backgroundColor: "#ffffff",
    color: "#0f172a",
    outline: "none",
  },
  primaryBtn: {
    marginTop: 4,
    padding: "11px 16px",
    fontSize: 14,
    fontWeight: 600,
    color: "#ffffff",
    backgroundColor: "#102542",
    border: "none",
    borderRadius: 8,
    cursor: "pointer",
  },
  primaryBtnInline: {
    padding: "10px 18px",
    fontSize: 14,
    fontWeight: 600,
    color: "#ffffff",
    backgroundColor: "#102542",
    border: "none",
    borderRadius: 8,
    cursor: "pointer",
    whiteSpace: "nowrap",
  },
  n8nBtn: {
    padding: "7px 12px",
    fontSize: 12,
    fontWeight: 700,
    color: "#0f766e",
    backgroundColor: "#ccfbf1",
    border: "1px solid #99f6e4",
    borderRadius: 8,
    cursor: "pointer",
    whiteSpace: "nowrap",
  },
  secondaryBtn: {
    padding: "8px 14px",
    fontSize: 13,
    fontWeight: 600,
    color: "#102542",
    backgroundColor: "#ffffff",
    border: "1px solid #cbd5e1",
    borderRadius: 8,
    cursor: "pointer",
  },
  topBar: {
    width: "100%",
    backgroundColor: "#102542",
    color: "#ffffff",
    padding: "1.25rem 2.25rem",
    borderBottom: "3px solid #2b6cb0",
  },
  topBarInner: {
    width: "100%",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 16,
    flexWrap: "wrap",
  },
  headerRight: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    flexWrap: "wrap",
  },
  navGroup: {
    display: "flex",
    gap: 6,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    padding: 4,
    borderRadius: 10,
  },
  navBtn: {
    padding: "7px 13px",
    fontSize: 13,
    fontWeight: 600,
    color: "#e2e8f0",
    backgroundColor: "transparent",
    border: "none",
    borderRadius: 8,
    cursor: "pointer",
  },
  navActive: {
    padding: "7px 13px",
    fontSize: 13,
    fontWeight: 700,
    color: "#102542",
    backgroundColor: "#ffffff",
    border: "none",
    borderRadius: 8,
    cursor: "pointer",
  },
  topTag: {
    fontSize: 11,
    letterSpacing: "0.06em",
    fontWeight: 700,
    color: "#90cdf4",
  },
  topTitle: {
    margin: "4px 0",
    fontSize: 23,
    fontWeight: 700,
    color: "#ffffff",
  },
  topMeta: {
    margin: 0,
    fontSize: 13,
    color: "#cbd5e1",
  },
  dashboardMain: {
    width: "100%",
    padding: "1.5rem 2.25rem",
    display: "flex",
    flexDirection: "column",
    gap: 18,
  },
  warnBanner: {
    padding: "10px 14px",
    borderRadius: 8,
    backgroundColor: "#fffbeb",
    border: "1px solid #fde68a",
    color: "#92400e",
    fontSize: 13,
    fontWeight: 600,
  },
  twoColGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))",
    gap: 18,
  },
  catalogGridLayout: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1.55fr) minmax(320px, 1fr)",
    gap: 18,
    alignItems: "start",
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: "1.35rem 1.5rem",
    border: "1px solid #d8e1ec",
    boxShadow: "0 4px 14px rgba(16, 37, 66, 0.05)",
  },
  sectionHeaderRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    flexWrap: "wrap",
    marginBottom: 10,
  },
  sectionTitle: {
    margin: 0,
    fontSize: 18,
    color: "#102542",
  },
  kpiRow: {
    display: "flex",
    gap: 8,
    flexWrap: "wrap",
  },
  kpiChip: {
    fontSize: 12,
    fontWeight: 700,
    color: "#102542",
    backgroundColor: "#e6f1f8",
    padding: "4px 10px",
    borderRadius: 999,
  },
  metaGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: 14,
    marginTop: 8,
  },
  infoBox: {
    backgroundColor: "#f8fafc",
    border: "1px solid #e2e8f0",
    borderRadius: 10,
    padding: "12px 14px",
  },
  microLabel: {
    display: "block",
    fontSize: 11,
    fontWeight: 700,
    textTransform: "uppercase",
    color: "#475569",
    marginBottom: 4,
  },
  metaValue: {
    margin: 0,
    fontSize: 14,
    fontWeight: 600,
    color: "#0f172a",
  },
  compList: {
    display: "flex",
    flexDirection: "column",
    gap: 12,
    marginTop: 8,
  },
  compItem: {
    display: "flex",
    flexDirection: "column",
    gap: 6,
  },
  compHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    fontSize: 13,
    gap: 8,
  },
  compName: {
    color: "#162032",
  },
  compCat: {
    color: "#64748b",
    fontSize: 12,
  },
  scorePill: {
    fontSize: 12,
    fontWeight: 700,
    color: "#102542",
    backgroundColor: "#e6f1f8",
    padding: "3px 9px",
    borderRadius: 999,
    whiteSpace: "nowrap",
  },
  progressTrack: {
    height: 8,
    backgroundColor: "#e2e8f0",
    borderRadius: 999,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#1b4965",
    borderRadius: 999,
  },
  chatForm: {
    display: "flex",
    gap: 8,
    marginTop: 12,
  },
  enfoqueBox: {
    marginTop: 12,
    padding: "9px 12px",
    borderRadius: 8,
    backgroundColor: "#e6f1f8",
    color: "#102542",
    fontSize: 13,
  },
  chatResponse: {
    marginTop: 10,
    padding: "11px 13px",
    borderRadius: 8,
    backgroundColor: "#f8fafc",
    border: "1px solid #cbd5e1",
    fontSize: 14,
    lineHeight: 1.5,
    color: "#1e293b",
  },
  filterRow: {
    display: "flex",
    gap: 6,
    flexWrap: "wrap",
  },
  filterBtn: {
    padding: "6px 11px",
    fontSize: 12,
    fontWeight: 600,
    borderRadius: 999,
    border: "1px solid #cbd5e1",
    backgroundColor: "#ffffff",
    color: "#334155",
    cursor: "pointer",
    textTransform: "capitalize",
  },
  filterActive: {
    padding: "6px 11px",
    fontSize: 12,
    fontWeight: 700,
    borderRadius: 999,
    border: "1px solid #102542",
    backgroundColor: "#102542",
    color: "#ffffff",
    cursor: "pointer",
    textTransform: "capitalize",
  },
  offersGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
    gap: 14,
    marginTop: 12,
  },
  offerCard: {
    border: "1px solid #dfe5ef",
    borderRadius: 10,
    padding: "1rem",
    display: "flex",
    flexDirection: "column",
    gap: 8,
  },
  offerTop: {
    display: "flex",
    justifyContent: "space-between",
    gap: 8,
  },
  codeBadge: {
    fontSize: 11,
    fontWeight: 700,
    color: "#334155",
    backgroundColor: "#f1f5f9",
    padding: "2px 7px",
    borderRadius: 6,
  },
  typeBadge: {
    fontSize: 11,
    fontWeight: 700,
    color: "#102542",
    backgroundColor: "#dbeafe",
    padding: "2px 7px",
    borderRadius: 6,
  },
  offerTitle: {
    margin: 0,
    fontSize: 15,
    color: "#102542",
  },
  offerSub: {
    margin: 0,
    fontSize: 12,
    color: "#475569",
  },
  chipsWrap: {
    display: "flex",
    flexWrap: "wrap",
    gap: 6,
  },
  compChip: {
    fontSize: 11,
    fontWeight: 600,
    color: "#1b4965",
    backgroundColor: "#e6f1f8",
    padding: "2px 7px",
    borderRadius: 6,
  },
  simBtn: {
    marginTop: "auto",
    padding: "8px 12px",
    fontSize: 12,
    fontWeight: 700,
    color: "#102542",
    backgroundColor: "#e6f1f8",
    border: "1px solid #b8d4ea",
    borderRadius: 8,
    cursor: "pointer",
  },
  simCard: {
    padding: "12px 14px",
    borderRadius: 10,
    backgroundColor: "#e6f1f8",
    border: "1px solid #b8d4ea",
    marginBottom: 14,
  },
  simTitle: {
    margin: "2px 0 6px",
    fontSize: 16,
    color: "#102542",
  },
  simDesc: {
    margin: 0,
    fontSize: 13,
    lineHeight: 1.5,
    color: "#1e293b",
  },
  mutedText: {
    margin: 0,
    fontSize: 14,
    color: "#64748b",
    lineHeight: 1.5,
  },
  errorText: {
    marginTop: 10,
    fontSize: 13,
    fontWeight: 600,
    color: "#b91c1c",
  },
  tableWrap: {
    overflowX: "auto",
    marginTop: 8,
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    fontSize: 13,
    textAlign: "left",
  },
  th: {
    padding: "10px 12px",
    borderBottom: "2px solid #e2e8f0",
    color: "#475569",
    fontWeight: 700,
    whiteSpace: "nowrap",
  },
  td: {
    padding: "10px 12px",
    borderBottom: "1px solid #eef2f6",
    color: "#1e293b",
  },
  statusBadge: {
    display: "inline-block",
    padding: "3px 9px",
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 600,
    backgroundColor: "#e6f1f8",
    color: "#102542",
  },

  loginFullScreen: {
    width: "100%",
    minHeight: "100vh",
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
    backgroundColor: "#eef2f7",
    color: "#162032",
    fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif",
  },
  loginLeftPanel: {
    backgroundColor: "#102542",
    color: "#ffffff",
    padding: "3rem",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    gap: 16,
    borderRight: "4px solid #2b6cb0",
  },
  loginHeroTitle: {
    margin: 0,
    fontSize: 32,
    fontWeight: 700,
    lineHeight: 1.2,
    color: "#ffffff",
  },
  loginHeroDesc: {
    margin: 0,
    fontSize: 15,
    lineHeight: 1.6,
    color: "#cbd5e1",
    maxWidth: 480,
  },
  loginHighlights: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
    gap: 12,
    marginTop: 10,
    maxWidth: 520,
  },
  loginHighlightItem: {
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    border: "1px solid rgba(144, 205, 244, 0.25)",
    borderRadius: 10,
    padding: "12px 14px",
    display: "flex",
    flexDirection: "column",
    gap: 4,
    fontSize: 13,
    color: "#e2e8f0",
  },
  loginRightPanel: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "2rem",
  },
  loginBox: {
    width: "100%",
    maxWidth: 420,
    padding: "2.25rem",
    backgroundColor: "#ffffff",
    borderRadius: 12,
    border: "1px solid #d8e1ec",
    boxShadow: "0 10px 28px rgba(16, 37, 66, 0.08)",
  },
};
