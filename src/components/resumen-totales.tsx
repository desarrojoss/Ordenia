import { precio } from "@/lib/format";

export function ResumenTotales({ subtotal, envio, total, gratisDesde }: { subtotal: number; envio: number; total: number; gratisDesde: number }) {
  return (
    <dl className="space-y-2 text-base">
      <div className="flex justify-between">
        <dt>Subtotal</dt>
        <dd>{precio(subtotal)}</dd>
      </div>
      <div className="flex justify-between">
        <dt>Envío</dt>
        <dd>{envio === 0 ? "Gratis" : precio(envio)}</dd>
      </div>
      {envio > 0 && gratisDesde > 0 && (
        <p className="text-xs">
          Te faltan {precio(gratisDesde - subtotal)} para envío gratis.
        </p>
      )}
      <div className="flex justify-between border-t-2 border-ink pt-2 font-display text-2xl">
        <dt>Total</dt>
        <dd>{precio(total)}</dd>
      </div>
    </dl>
  );
}
