import type React from "react";
import { cn } from "../lib/cn";

export type Opcion<T extends string> = { value: T; label: string };

type PropsSegmentado<T extends string> = { value: T; onChange: (valor: T) => void; options: Opcion<T>[]; className?: string };

export function Segmentado<T extends string>({ value, onChange, options, className }: PropsSegmentado<T>) {
  return (
    <div role="tablist" className={cn("inline-flex p-1 rounded-md bg-surface border border-line gap-1", className)}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="tab"
          aria-selected={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn("min-h-9 px-3.5 rounded-[10px] text-sm font-semibold cursor-pointer transition-colors whitespace-nowrap", value === o.value ? "bg-brand text-brand-ink" : "text-ink-2 hover:bg-surface-soft")}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Chip({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        "shrink-0 inline-flex items-center gap-1.5 min-h-10 px-4 rounded-full border text-sm font-semibold cursor-pointer transition-colors",
        pressed ? "bg-brand border-brand text-brand-ink" : "bg-surface border-line text-ink-2 hover:bg-surface-soft",
      )}
    >
      {children}
    </button>
  );
}
