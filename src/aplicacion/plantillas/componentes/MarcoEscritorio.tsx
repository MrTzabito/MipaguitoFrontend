import type React from "react";
import { useLocation } from "react-router";
import { Logo } from "@/compartido/componentes";
import { AvisoSinConexion } from "./AreaProtegida";
import { MARGEN_LATERAL } from "./estilos";
import { BarraLateral } from "./Navegacion";

type Props = {
  sidebar: React.ComponentProps<typeof BarraLateral>;
  /** Encabezado en celular (logo + acciones). */
  encabezadoMovil: React.ReactNode;
  /** Acciones a la derecha de la barra superior en tablet/escritorio. */
  accionesEscritorio: React.ReactNode;
  /** Navegación inferior en celular (titular). */
  navegacionMovil?: React.ReactNode;
  children: React.ReactNode;
};

/** Esqueleto común de titular y administrador: sidebar desde 768px, compacto hasta 1024px. */
export function MarcoEscritorio({ sidebar, encabezadoMovil, accionesEscritorio, navegacionMovil, children }: Props) {
  const { pathname } = useLocation();
  return (
    <>
      <AvisoSinConexion />
      <div className="md:flex md:min-h-screen">
        <div className="max-md:hidden lg:hidden sticky top-0 h-screen shrink-0"><BarraLateral {...sidebar} compacta /></div>
        <div className="max-lg:hidden sticky top-0 h-screen shrink-0"><BarraLateral {...sidebar} /></div>
        <div className="flex-1 min-w-0">
          <div className="md:hidden" style={MARGEN_LATERAL}>{encabezadoMovil}</div>
          <div className="max-md:hidden flex items-center justify-end gap-2 pt-5 pb-1 px-8">
            <span className="md:block lg:hidden mr-auto"><Logo className="h-8" /></span>
            {accionesEscritorio}
          </div>
          <main key={pathname} className="anim-fade mx-auto w-full max-w-[1200px] pt-1 md:pt-3 pb-28 md:pb-12 md:!px-8" style={MARGEN_LATERAL}>
            {children}
          </main>
        </div>
      </div>
      {navegacionMovil && <div className="md:hidden">{navegacionMovil}</div>}
    </>
  );
}
