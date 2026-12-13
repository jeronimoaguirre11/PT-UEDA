const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export async function loginEstudiante(correo: string, cedula: string) {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ correo, cedula }),
  });
  if (!res.ok) throw new Error("Correo o cédula no encontrados.");
  return res.json();
}

export async function getTrayectoria(idEstudiante: number) {
  const res = await fetch(`${API_URL}/trayectoria/${idEstudiante}`);
  if (!res.ok) throw new Error("No se pudo cargar la trayectoria.");
  return res.json();
}

export async function getCatalogo() {
  const res = await fetch(`${API_URL}/trayectoria/catalogo`);
  if (!res.ok) throw new Error("No se pudo cargar el catálogo académico.");
  return res.json();
}

export async function enviarConsultaChat(
  idEstudiante: number,
  mensaje: string,
) {
  const res = await fetch(`${API_URL}/chatbot/consultar`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idEstudiante, mensaje }),
  });
  if (!res.ok) throw new Error("Error al consultar el asistente.");
  return res.json();
}
