import { LOGOS, MONEDITA, type Animo } from "@/recursos";
import { cn } from "../lib/cn";

export function Logo({ className, stacked }: { className?: string; stacked?: boolean }) {
  return (
    <span className={cn("inline-flex", className)}>
      <img src={stacked ? LOGOS.apiladoColor : LOGOS.logoColor} alt="MiPaguito" className="logo-light h-full w-auto" />
      <img src={stacked ? LOGOS.apiladoOscuro : LOGOS.logoOscuro} alt="MiPaguito" className="logo-dark h-full w-auto" />
    </span>
  );
}

export function Isotipo({ className }: { className?: string }) {
  return <img src={LOGOS.isotipo} alt="MiPaguito" className={className} />;
}

export function Monedita({ animo, className }: { animo: Animo; className?: string }) {
  return <img src={MONEDITA[animo]} alt="" className={cn("size-24", className)} />;
}
