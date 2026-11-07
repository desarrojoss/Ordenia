import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/login-form";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

export default function Login() {
  const demo = process.env.DEMO_EMAIL && process.env.DEMO_PASSWORD ? { email: process.env.DEMO_EMAIL, password: process.env.DEMO_PASSWORD } : null;
  return (
    <main className="mx-auto grid w-full max-w-md flex-1 content-center gap-6 px-4 py-12">
      <div>
        <p className="font-display text-4xl">
          BARRIO<span className="text-pink">.</span>
        </p>
        <h1 className="mt-1 text-lg font-bold uppercase">Panel de administración</h1>
      </div>
      <LoginForm demo={demo} />
      <Link href="/" className="toque text-sm font-bold uppercase underline underline-offset-4">← Volver a la tienda</Link>
    </main>
  );
}
