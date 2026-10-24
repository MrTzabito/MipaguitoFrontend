import { scaleBand, scaleLinear } from "d3-scale";
import { useState } from "react";
import { useAncho, type PuntoSerie } from "./useAncho";

type PropsGraficoBarras = { data: PuntoSerie[]; height?: number; format?: (v: number) => string; highlightLast?: boolean; label: string };

export function GraficoBarras({ data, height = 200, format = String, highlightLast, label }: PropsGraficoBarras) {
  const [box, W] = useAncho<HTMLElement>();
  const [hover, setHover] = useState<number | null>(null);
  const m = { t: 20, r: 8, b: 28, l: 52 };
  const max = Math.max(1, ...data.map((d) => d.valor));
  const y = scaleLinear().domain([0, max]).nice(4).range([height - m.b, m.t]);
  const x = scaleBand().domain(data.map((d) => d.etiqueta)).range([m.l, W - m.r]).padding(0.32);

  return (
    <figure className="w-full" ref={box}>
      <svg width={W} height={height} viewBox={`0 0 ${W} ${height}`} className="block max-w-full" role="img" aria-label={label}>
        {y.ticks(4).map((t) => (
          <g key={t}>
            <line x1={m.l} x2={W - m.r} y1={y(t)} y2={y(t)} stroke="var(--line)" />
            <text x={m.l - 8} y={y(t)} dy="0.32em" textAnchor="end" fontSize="11" fill="var(--subtle)">{format(t)}</text>
          </g>
        ))}
        {data.map((d, i) => {
          const activo = hover === i || (hover === null && highlightLast && i === data.length - 1);
          const bx = x(d.etiqueta) ?? 0;
          return (
            <g key={d.etiqueta} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
              <rect x={bx - 4} y={m.t} width={x.bandwidth() + 8} height={height - m.b - m.t} fill="transparent" />
              <rect x={bx} y={y(d.valor)} width={x.bandwidth()} height={Math.max(0, height - m.b - y(d.valor))} rx={Math.min(6, x.bandwidth() / 2)} fill="var(--brand)" opacity={activo ? 1 : 0.38} />
              {(data.length <= 8 || W > 480 || i % 2 === 0) && (
                <text x={bx + x.bandwidth() / 2} y={height - 8} textAnchor="middle" fontSize="11" fill="var(--subtle)">{d.etiqueta}</text>
              )}
              {activo && (
                <text x={bx + x.bandwidth() / 2} y={y(d.valor) - 6} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--ink)">{format(d.valor)}</text>
              )}
            </g>
          );
        })}
      </svg>
    </figure>
  );
}
