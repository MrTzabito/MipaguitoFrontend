import { cn } from "../lib/cn";
import { iniciales } from "../utilidades/texto";

export function Avatar({ name, className, muted }: { name: string; className?: string; muted?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid place-items-center shrink-0 size-11 rounded-full bg-surface-soft border border-line font-display font-bold text-[15px]",
        muted ? "text-subtle" : "text-brand",
        className,
      )}
    >
      {iniciales(name)}
    </span>
  );
}
