import { cva, type VariantProps } from "class-variance-authority";
import type React from "react";
import { cn } from "../lib/cn";
import { Icono, type NombreIcono } from "./Icono";

export const variantesBoton = cva(
  "inline-flex items-center justify-center gap-2 font-display font-bold whitespace-nowrap border-2 border-transparent transition-[background,transform,opacity] duration-150 active:scale-[.98] disabled:opacity-45 disabled:cursor-not-allowed disabled:active:scale-100 cursor-pointer select-none",
  {
    variants: {
      variant: {
        primary: "bg-brand text-brand-ink hover:opacity-92",
        accent: "bg-accent text-accent-ink hover:opacity-92",
        outline: "bg-transparent text-brand border-brand hover:bg-surface-soft",
        ghost: "bg-transparent text-ink-2 hover:bg-surface-soft",
        danger: "bg-danger text-surface hover:opacity-92",
        soft: "bg-surface text-ink border-line border hover:bg-surface-soft",
      },
      size: {
        md: "min-h-12 px-6 text-base rounded-md",
        lg: "min-h-14 px-6 text-[17px] rounded-md",
        sm: "min-h-10 px-4 text-sm rounded-[12px]",
        icon: "size-11 rounded-md p-0",
      },
      block: { true: "w-full flex" },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

type PropsBoton = React.ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof variantesBoton> & { icon?: NombreIcono; iconRight?: NombreIcono; cargando?: boolean };

export function Boton({ className, variant, size, block, icon, iconRight, cargando, disabled, children, type = "button", ...props }: PropsBoton) {
  return (
    <button type={type} className={cn(variantesBoton({ variant, size, block }), className)} disabled={disabled || cargando} aria-busy={cargando || undefined} {...props}>
      {icon && <Icono name={icon} />}
      {children}
      {iconRight && <Icono name={iconRight} />}
    </button>
  );
}

type PropsBotonIcono = React.ButtonHTMLAttributes<HTMLButtonElement> & { icon: NombreIcono; label: string; badge?: boolean };

export function BotonIcono({ icon, label, badge, className, type = "button", ...props }: PropsBotonIcono) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cn("relative inline-grid place-items-center size-11 rounded-md border border-line bg-surface text-ink hover:bg-surface-soft cursor-pointer", className)}
      {...props}
    >
      <Icono name={icon} />
      {badge && <span className="absolute top-[9px] right-[10px] size-[9px] rounded-full bg-brand border-2 border-surface" />}
    </button>
  );
}
