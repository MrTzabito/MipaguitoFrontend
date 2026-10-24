import { useLocation } from "react-router";
import { useUsuario } from "@/modulos/autenticacion";
import { rutas } from "@/compartido/constantes/rutas";
import { primerNombre } from "@/compartido/utilidades";
import { AvisoSinConexion, ContenidoDelNegocio } from "./componentes/AreaProtegida";
import { MARGEN_LATERAL } from "./componentes/estilos";
import { NavegacionInferior, EncabezadoMovil } from "./componentes/Navegacion";
import type { ItemNavegacion } from "./componentes/itemNavegacion";

const NAV: ItemNavegacion[] = [
  { to: rutas.inicio("trabajador"), label: "Validar", icon: "shield", exacta: true },
  { to: rutas.trabajador.historial, label: "Mi historial", icon: "history" },
  { to: rutas.perfil("trabajador"), label: "Perfil", icon: "user" },
];

/**
 * Una sola columna, pensada para el celular del trabajador. No hay listas de pagos
 * ni notificaciones: el trabajador no debe ver las ventas del negocio.
 */
export function PlantillaTrabajador() {
  const usuario = useUsuario();
  const { pathname } = useLocation();

  return (
    <>
      <AvisoSinConexion />
      <div className="mx-auto w-full max-w-[520px] pb-28" style={MARGEN_LATERAL}>
        <EncabezadoMovil
          right={
            <span className="text-right min-w-0">
              <b className="block font-display text-sm leading-[18px] text-ink truncate">{usuario.negocio?.nombre}</b>
              <span className="text-xs text-subtle">{primerNombre(usuario.nombre)} atiende</span>
            </span>
          }
        />
        <main key={pathname} className="anim-fade">
          <ContenidoDelNegocio />
        </main>
      </div>
      <NavegacionInferior items={NAV} />
    </>
  );
}
