"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { iniciarSesion } from "@/app/admin/actions";

const campo = "mt-1 block w-full border-2 border-ink bg-white px-3 py-3 text-base outline-none focus:border-blue";

export function LoginForm({ demo }: { demo: { email: string; password: string } | null }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setCargando(true);
    setError("");
    const r = await iniciarSesion(email, password).catch(() => ({ error: "No pudimos conectar. Intenta de nuevo." }));
    if ("error" in r) {
      setError(r.error);
      setCargando(false);
      return;
    }
    // Next conserva el estado de las páginas visitadas: se limpia antes de salir del login
    setPassword("");
    setCargando(false);
    router.replace("/admin");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <form onSubmit={enviar} className="caja space-y-4 p-5">
        <label className="block font-bold">
          Correo
          <input type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} className={campo} />
        </label>
        <label className="block font-bold">
          Contraseña
          <input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={campo} />
        </label>
        {error && (
          <p role="alert" className="border-2 border-ink bg-pink p-3 text-sm font-bold">
            {error}
          </p>
        )}
        <button type="submit" className="boton w-full" disabled={cargando}>
          {cargando ? "Entrando…" : "Entrar"}
        </button>
      </form>

      {demo && (
        <div className="caja bg-yellow p-5">
          <p className="font-display uppercase">Prueba la demo</p>
          <p className="mt-1 text-sm">Entra con este usuario de muestra. Los cambios se reinician cada noche.</p>
          <dl className="mt-3 space-y-1 text-sm">
            <div className="flex gap-2">
              <dt className="font-bold">Correo:</dt>
              <dd>{demo.email}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="font-bold">Contraseña:</dt>
              <dd>{demo.password}</dd>
            </div>
          </dl>
          <button
            type="button"
            className="boton mt-4 w-full bg-white"
            onClick={() => {
              setEmail(demo.email);
              setPassword(demo.password);
            }}
          >
            Usar credenciales demo
          </button>
        </div>
      )}
    </div>
  );
}
