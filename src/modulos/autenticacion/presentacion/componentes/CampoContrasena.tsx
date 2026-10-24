import React, { useState } from "react";
import { Icono, Entrada } from "@/compartido/ui";

/** Entrada de contraseña con botón para mostrarla (útil en celular). */
export const CampoContrasena = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(function CampoContrasena(props, ref) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <Entrada ref={ref} type={visible ? "text" : "password"} className="pr-12" {...props} />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
        className="absolute right-1 top-1/2 -translate-y-1/2 grid place-items-center size-10 rounded-sm text-subtle cursor-pointer hover:bg-surface-soft"
      >
        <Icono name={visible ? "eye-off" : "eye"} />
      </button>
    </div>
  );
});
