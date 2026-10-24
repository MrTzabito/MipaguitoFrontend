import type React from "react";
import { cn } from "@/compartido/lib/cn";
import { Tarjeta, Icono } from "@/compartido/ui";
import { diasEntre, formatFecha, formatSoles, plural } from "@/compartido/utilidades";
import { diasRestantes, estadoDeSuscripcion, type Suscripcion } from "../../dominio";
import { InsigniaEstadoSuscripcion } from "./InsigniaEstadoSuscripcion";

type Props = { actual: Suscripcion; proxima?: Suscripcion; trabajadoresActivos?: number; ahora: Date; footer?: React.ReactNode };

export function TarjetaSuscripcion({ actual, proxima, trabajadoresActivos, ahora, footer }: Props) {
  const { plan } = actual;
  const estado = estadoDeSuscripcion(actual, ahora);
  const duracion = Math.max(1, diasEntre(actual.inicio, actual.fin));
  const restantes = diasRestantes(actual, ahora);
  const usados = Math.min(duracion, duracion - restantes);

  return (
    <Tarjeta className="flex flex-col gap-4 p-5 sm:p-6">
      <div className="flex justify-between items-start gap-3">
        <div>
          <span className="label-caps">Tu plan</span>
          <p className="mt-0.5 font-display font-bold text-xl leading-[26px] text-ink">{plan.nombre} · {plural(plan.maxTrabajadores, "trabajador", "trabajadores")}</p>
        </div>
        <InsigniaEstadoSuscripcion ultima={actual} ahora={ahora} />
      </div>
      <div className="flex items-baseline gap-2">
        <span className={cn("font-display font-extrabold text-[32px] leading-9", estado === "vencida" ? "text-danger" : "text-brand")}>{restantes}</span>
        <span className="text-sm text-muted">días restantes de {duracion}</span>
      </div>
      <div className="h-2.5 rounded-full bg-line overflow-hidden" role="progressbar" aria-valuenow={usados} aria-valuemin={0} aria-valuemax={duracion} aria-label="Días usados del periodo">
        <span
          className={cn("block h-full rounded-full", estado === "por_vencer" ? "bg-warning" : estado === "vencida" ? "bg-danger" : "bg-brand")}
          style={{ width: `${(usados / duracion) * 100}%` }}
        />
      </div>
      <dl className="grid grid-cols-2 gap-3">
        <Celda k="Inicio" v={formatFecha(actual.inicio)} />
        <Celda k="Vence" v={formatFecha(actual.fin)} />
        {trabajadoresActivos !== undefined && <Celda k="Trabajadores" v={`${trabajadoresActivos} de ${plan.maxTrabajadores}`} />}
        <Celda k="Precio" v={`${formatSoles(plan.precio)} / ${duracion} días`} />
      </dl>
      {proxima && (
        <p className="flex items-start gap-2 text-sm text-ink-2 bg-success-bg/60 rounded-[12px] p-3">
          <Icono name="calendar" size={16} className="mt-0.5 text-success" />
          Ya renovaste: el siguiente periodo va del {formatFecha(proxima.inicio)} al {formatFecha(proxima.fin)}.
        </p>
      )}
      {footer}
    </Tarjeta>
  );
}

function Celda({ k, v }: { k: string; v: string }) {
  return (
    <div className="p-3 rounded-[12px] bg-surface-soft min-w-0">
      <dt className="text-xs text-subtle">{k}</dt>
      <dd className="mt-0.5 font-semibold text-[15px] text-ink truncate">{v}</dd>
    </div>
  );
}
