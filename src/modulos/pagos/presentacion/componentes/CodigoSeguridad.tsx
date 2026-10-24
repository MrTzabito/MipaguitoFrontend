import { cn } from "@/compartido/lib/cn";

/** Código de seguridad de 3 dígitos del pago, como lo ve el cliente en su Yape. */
export function CodigoSeguridad({ codigo, className }: { codigo: string; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 min-h-8 px-2.5 rounded-sm border border-line bg-surface-soft text-[13px] font-semibold text-ink-2", className)}>
      Código <b className="font-display tracking-[.12em] text-ink">{codigo}</b>
    </span>
  );
}
