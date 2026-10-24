import { scaleLinear } from "d3-scale";
import { area, curveMonotoneX, line } from "d3-shape";
import { useId } from "react";
import { useAncho, type PuntoSerie } from "./useAncho";

type PropsGraficoArea = { data: PuntoSerie[]; height?: number; format?: (v: number) => string; label: string };

type Punto = [number, number];

export function GraficoArea({ data, height = 200, format = String, label }: PropsGraficoArea) {
  const [box, W] = useAncho<HTMLDivElement>();
  const gid = useId().replace(/:/g, "");
  const ultimo = data[data.length - 1];
  if (!ultimo) return null;

  const m = { t: 22, r: 16, b: 28, l: 60 };
  const max = Math.max(1, ...data.map((d) => d.valor));
  const y = scaleLinear().domain([0, max]).nice(4).range([height - m.b, m.t]);
  const paso = (W - m.l - m.r) / Math.max(1, data.length - 1);
  const xs = (i: number) => m.l + i * paso;
  const puntos = data.map((d, i): Punto => [xs(i), y(d.valor)]);
  const pathArea = area<Punto>().x((p) => p[0]).y0(height - m.b).y1((p) => p[1]).curve(curveMonotoneX)(puntos) ?? "";
  const pathLinea = line<Punto>().x((p) => p[0]).y((p) => p[1]).curve(curveMonotoneX)(puntos) ?? "";
  const [ux, uy] = puntos[puntos.length - 1]!;

  return (
    <div ref={box} className="w-full">
      <svg width={W} height={height} viewBox={`0 0 ${W} ${height}`} className="block max-w-full" role="img" aria-label={label}>
        <defs>
          <linearGradient id={gid} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="var(--brand)" stopOpacity="0.28" />
            <stop offset="1" stopColor="var(--brand)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {y.ticks(4).map((t) => (
          <g key={t}>
            <line x1={m.l} x2={W - m.r} y1={y(t)} y2={y(t)} stroke="var(--line)" />
            <text x={m.l - 8} y={y(t)} dy="0.32em" textAnchor="end" fontSize="11" fill="var(--subtle)">{format(t)}</text>
          </g>
        ))}
        <path d={pathArea} fill={`url(#${gid})`} />
        <path d={pathLinea} fill="none" stroke="var(--brand)" strokeWidth="2.5" />
        {data.map((d, i) => (
          <text key={d.etiqueta} x={xs(i)} y={height - 8} textAnchor="middle" fontSize="11" fill="var(--subtle)">{d.etiqueta}</text>
        ))}
        <circle cx={ux} cy={uy} r="5" fill="var(--brand)" stroke="var(--surface)" strokeWidth="2.5" />
        <text x={ux - 8} y={uy - 12} textAnchor="end" fontSize="12" fontWeight="700" fill="var(--ink)">{format(ultimo.valor)}</text>
      </svg>
    </div>
  );
}
