import { cn } from "../lib/cn";

type PropsInterruptor = { checked: boolean; onChange: (valor: boolean) => void; label: string; disabled?: boolean };

export function Interruptor({ checked, onChange, label, disabled }: PropsInterruptor) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative shrink-0 w-[52px] h-8 rounded-full transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed",
        checked ? "bg-brand" : "bg-line",
      )}
    >
      <span className={cn("absolute top-1 left-1 size-6 rounded-full shadow-[0_1px_3px_rgba(11,31,68,.3)] transition-transform", checked ? "translate-x-5 bg-brand-ink" : "bg-white")} />
    </button>
  );
}
