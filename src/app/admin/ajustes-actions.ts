"use server";

import { updateTag } from "next/cache";
import { esDemo, requireAdmin } from "@/lib/auth-server";
import { type EntradaAjustes, validarAjustes } from "@/lib/ajustes-form";
import { getDb } from "@/lib/firebase-admin";
import type { Ajustes } from "@/lib/types";

export async function guardarAjustes(entrada: EntradaAjustes): Promise<{ ok: true } | { ok: false; error: string }> {
  const admin = await requireAdmin();
  const ref = getDb().doc("settings/store");
  const actual = (await ref.get()).data() as Ajustes;
  // En la demo pública cualquiera puede entrar: no se le deja cambiar a qué WhatsApp llegan los pedidos.
  const v = validarAjustes(esDemo(admin.email) ? { ...entrada, whatsapp: actual.whatsapp } : entrada, `https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}/`);
  if ("error" in v) return { ok: false, error: v.error };
  await ref.set(v.valor);
  updateTag("settings");
  return { ok: true };
}
