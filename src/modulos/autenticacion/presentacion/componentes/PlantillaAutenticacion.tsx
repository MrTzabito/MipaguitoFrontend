import type React from "react";
import { Logo, Monedita } from "@/compartido/componentes";

/** Panel de marca (escritorio) + columna del formulario. */
export function PlantillaAutenticacion({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="max-lg:hidden bg-brand text-brand-ink flex flex-col justify-between p-12">
        <span className="label-caps !text-brand-ink opacity-80">Un producto de HistroSoft</span>
        <div className="flex flex-col gap-6 max-w-[460px]">
          <span className="self-start grid place-items-center size-32 rounded-full bg-white"><Monedita animo="hola" className="size-28" /></span>
          <h1 className="font-display font-extrabold text-[52px] leading-[1.05] tracking-[-0.03em]">Tu paguito, validado al toque.</h1>
          <p className="text-lg leading-relaxed opacity-90">MiPaguito te confirma en segundos si el pago llegó de verdad a la cuenta del dueño. Para bodegas, tiendas y puestos.</p>
        </div>
        <p className="text-sm opacity-80">MiPaguito no está afiliado a Yape ni al BCP.</p>
      </div>
      <div className="flex items-center justify-center py-10" style={{ paddingLeft: "max(16px, env(safe-area-inset-left, 0px))", paddingRight: "max(16px, env(safe-area-inset-right, 0px))" }}>
        <div className="w-full max-w-[400px] flex flex-col gap-6">
          <Logo stacked className="h-24 self-center lg:hidden" />
          {children}
        </div>
      </div>
    </div>
  );
}
