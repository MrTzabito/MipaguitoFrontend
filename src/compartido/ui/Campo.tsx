import React from "react";
import { cn } from "../lib/cn";
import { Icono } from "./Icono";

type PropsCampo = { label: string; hint?: string; error?: string; children: React.ReactNode; className?: string; htmlFor?: string };

export function Campo({ label, hint, error, children, className, htmlFor }: PropsCampo) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={htmlFor} className="text-sm font-semibold text-ink-2">{label}</label>
      {children}
      {(error || hint) && <p className={cn("text-[13px]", error ? "text-danger" : "text-subtle")}>{error || hint}</p>}
    </div>
  );
}

const inputCls =
  "w-full min-h-12 px-3.5 rounded-sm border-2 border-line bg-surface text-ink text-[15px] font-medium placeholder:text-subtle focus:border-brand focus:outline-none focus-visible:outline-none aria-invalid:border-danger disabled:opacity-60";

export const Entrada = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(function Entrada({ className, ...props }, ref) {
  return <input ref={ref} className={cn(inputCls, className)} {...props} />;
});

export const Selector = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(function Selector({ className, children, ...props }, ref) {
  return (
    <div className="relative">
      <select ref={ref} className={cn(inputCls, "appearance-none pr-10 cursor-pointer", className)} {...props}>{children}</select>
      <Icono name="chevron-down" className="absolute right-3 top-1/2 -translate-y-1/2 text-subtle pointer-events-none" />
    </div>
  );
});

/** Mensaje de error de formulario o de servidor. */
export function ErrorFormulario({ children }: { children?: React.ReactNode }) {
  if (!children) return null;
  return <p role="alert" className="text-sm text-danger bg-danger-bg rounded-sm px-3 py-2">{children}</p>;
}
