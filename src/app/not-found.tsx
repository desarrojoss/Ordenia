import Link from "next/link";

export default function NoEncontrado() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-20 text-center">
      <p className="font-display text-7xl">404</p>
      <p className="mt-2 text-xl">Esa prenda ya no está o el link está mal escrito.</p>
      <Link href="/" className="boton mt-6">Ver el catálogo</Link>
    </main>
  );
}
