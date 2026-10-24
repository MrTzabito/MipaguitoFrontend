import { Navigate, Outlet, useLocation } from "react-router";
import { useSesion } from "@/modulos/autenticacion";
import { EstadoVacio, Monedita } from "@/compartido/componentes";
import { rutas } from "@/compartido/constantes/rutas";
import { mensajeDeError } from "@/compartido/lib/http";
import { Boton, Tarjeta } from "@/compartido/ui";

export function PantallaCarga() {
  return (
    <div className="min-h-screen grid place-items-center" aria-busy="true" aria-label="Cargando MiPaguito">
      <Monedita animo="hola" className="size-20 animate-pulse" />
    </div>
  );
}

/** Exige una sesión activa; si no la hay, manda al login recordando a dónde quería ir. */
export function RutaProtegida() {
  const { estado, usuario, error, reintentar } = useSesion();
  const location = useLocation();

  if (estado === "cargando") return <PantallaCarga />;
  if (estado === "error") {
    return (
      <div className="min-h-screen grid place-items-center p-4">
        <Tarjeta className="max-w-[440px] w-full">
          <EstadoVacio icon="wifi-off" title="No pudimos conectarnos" text={mensajeDeError(error)} action={<Boton icon="refresh" onClick={reintentar}>Reintentar</Boton>} />
        </Tarjeta>
      </div>
    );
  }
  if (estado === "anonimo" || !usuario) return <Navigate to={rutas.login} replace state={{ desde: location.pathname }} />;
  return <Outlet />;
}
