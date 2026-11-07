import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Revisión rápida y optimista: solo mira que exista la cookie. La verificación real (firma, expiración,
// correo permitido) la hace requireAdmin() en cada página y acción del admin.
export const config = { matcher: ["/admin", "/admin/((?!login).*)"] };

export function proxy(req: NextRequest) {
  if (!req.cookies.has("admin_session")) return NextResponse.redirect(new URL("/admin/login", req.url));
  return NextResponse.next();
}
