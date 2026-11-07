import type { DecodedIdToken } from "firebase-admin/auth";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getAuthAdmin } from "./firebase-admin";

export const COOKIE = "admin_session";
export const DURACION_MS = 5 * 24 * 60 * 60 * 1000; // 5 días

// Cualquiera puede crear usuarios en Firebase Auth con la API key pública (el registro abierto no se puede
// apagar sin Identity Platform), así que solo estos correos entran al admin: el dueño y el usuario demo.
export const correosPermitidos = () =>
  [process.env.ADMIN_EMAIL, process.env.DEMO_EMAIL].filter(Boolean).map((e) => e!.trim().toLowerCase());

export const esDemo = (email?: string) => !!email && email.toLowerCase() === process.env.DEMO_EMAIL?.trim().toLowerCase();

/** Verifica la cookie de sesión de verdad (firma, expiración, revocación) y que el correo esté permitido. */
export async function getAdmin(): Promise<DecodedIdToken | null> {
  const cookie = (await cookies()).get(COOKIE)?.value;
  if (!cookie) return null;
  try {
    const d = await getAuthAdmin().verifySessionCookie(cookie, true);
    return d.email && correosPermitidos().includes(d.email.toLowerCase()) ? d : null;
  } catch {
    return null;
  }
}

/** Para páginas y acciones protegidas: sin sesión válida, al login. */
export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}
