import { Outlet, useMatch } from "react-router";
import { motivoDeBloqueo, useUsuario } from "@/modulos/autenticacion";
import { AccesoBloqueado } from "@/modulos/suscripciones";
import { rutas } from "@/compartido/constantes/rutas";
import { useEnLinea } from "@/compartido/hooks";
import { Icono } from "@/compartido/ui";
import { MARGEN_LATERAL } from "./estilos";

/**
 * Contenido de las áreas de titular y trabajador: si el negocio no tiene acceso
 * (vencido o suspendido) solo se puede entrar al perfil (para cerrar sesión).
 */
export function ContenidoDelNegocio() {
  const usuario = useUsuario();
  const enPerfil = useMatch(rutas.perfil(usuario.rol));
  const motivo = motivoDeBloqueo(usuario);
  if (motivo && !enPerfil) {
    return <AccesoBloqueado motivo={motivo} esTrabajador={usuario.rol === "trabajador"} negocio={usuario.negocio?.nombre ?? "tu negocio"} vencioEl={usuario.negocio?.suscripcionVenceEl} />;
  }
  return <Outlet />;
}

export function AvisoSinConexion() {
  const enLinea = useEnLinea();
  if (enLinea) return null;
  return (
    <div role="status" className="flex items-center justify-center gap-2 py-2 text-sm font-semibold bg-warning-bg text-warning" style={MARGEN_LATERAL}>
      <Icono name="wifi-off" size={16} /> Sin conexión. Los pagos no se están actualizando.
    </div>
  );
}
