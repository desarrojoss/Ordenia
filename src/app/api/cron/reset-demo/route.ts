import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { reiniciarDemo } from "@/lib/demo-reset";

// Cron diario de Vercel (ver vercel.json). Vercel manda `Authorization: Bearer $CRON_SECRET`.
export async function GET(req: Request) {
  const secreto = process.env.CRON_SECRET;
  const recibido = req.headers.get("authorization") ?? "";
  const esperado = `Bearer ${secreto}`;
  const valido = !!secreto && recibido.length === esperado.length && timingSafeEqual(Buffer.from(recibido), Buffer.from(esperado));
  if (!valido) return new Response("No autorizado", { status: 401 });

  const r = await reiniciarDemo();
  revalidateTag("catalog", { expire: 0 });
  revalidateTag("settings", { expire: 0 });
  return Response.json({ ok: true, ...r });
}
