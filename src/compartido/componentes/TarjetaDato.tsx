import type React from "react";
import { cn } from "../lib/cn";
import { Icono, Esqueleto, type NombreIcono } from "../ui";

type PropsTarjetaDato = {
  label: string;
  value: string;
  foot?: React.ReactNode;
  brand?: boolean;
  icon?: NombreIcono;
  trend?: { dir: "up" | "down"; text: string };
  className?: string;
};

export function TarjetaDato({ label, value, foot, brand, icon, trend, className }: PropsTarjetaDato) {
  return (
    <div className={cn("flex flex-col gap-1.5 p-4 sm:p-6 rounded-lg border min-w-0", brand ? "bg-brand border-transparent text-brand-ink" : "bg-surface border-line shadow-card", className)}>
      <div className="flex items-center justify-between gap-2">
        <span className={cn("label-caps", brand && "!text-brand-ink opacity-85")}>{label}</span>
        {icon && (
          <span className={cn("max-sm:hidden grid place-items-center size-9 rounded-full shrink-0", brand ? "bg-white/15" : "bg-surface-soft text-brand")}>
            <Icono name={icon} size={18} />
          </span>
        )}
      </div>
      <span
        className={cn(
          "font-display font-extrabold tracking-[-0.02em]",
          brand ? "text-[40px] leading-[44px] max-sm:text-[34px] max-sm:leading-[40px]" : "text-[22px] leading-7 sm:text-[28px] sm:leading-[34px] text-ink truncate",
        )}
      >
        {value}
      </span>
      {(foot || trend) && (
        <span className={cn("flex flex-wrap items-center gap-x-1.5 text-[13px] sm:text-sm", brand ? "text-brand-ink" : "text-muted")}>
          {trend && <span className={cn("font-semibold", trend.dir === "up" ? "text-success" : "text-danger")}>{trend.text}</span>}
          {foot}
        </span>
      )}
    </div>
  );
}

export function EsqueletoDato({ className }: { className?: string }) {
  return (
    <div className={cn("flex flex-col gap-2.5 p-6 rounded-lg border border-line bg-surface", className)} aria-hidden="true">
      <Esqueleto className="h-3 w-28" />
      <Esqueleto className="h-9 w-40 max-w-full" />
      <Esqueleto className="h-3.5 w-32 max-w-full" />
    </div>
  );
}
