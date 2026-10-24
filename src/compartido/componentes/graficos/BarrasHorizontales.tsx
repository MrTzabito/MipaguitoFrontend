import type { PuntoSerie } from "./useAncho";

/** Ranking simple con barras proporcionales al mayor valor. */
export function BarrasHorizontales({ data }: { data: PuntoSerie[] }) {
  const max = Math.max(1, ...data.map((d) => d.valor));
  return (
    <div className="flex flex-col gap-3 mt-1">
      {data.map((r) => (
        <div key={r.etiqueta} className="grid grid-cols-[110px_minmax(0,1fr)_32px] items-center gap-3">
          <span className="text-sm text-ink-2 truncate">{r.etiqueta}</span>
          <span className="h-3 rounded-full bg-line overflow-hidden">
            <span className="block h-full rounded-full bg-brand" style={{ width: `${(r.valor / max) * 100}%` }} />
          </span>
          <span className="text-sm font-semibold text-ink text-right">{r.valor}</span>
        </div>
      ))}
    </div>
  );
}
