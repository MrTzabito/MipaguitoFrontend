import { Navigate, Outlet } from "react-router";
import { useUsuario } from "@/modulos/autenticacion";
import { rutas } from "@/compartido/constantes/rutas";
import type { Rol } from "@/compartido/tipos";

/** Cada área (/admin, /titular, /trabajador) es solo para su rol. */
export function GuardiaRol({ rol }: { rol: Rol }) {
  const usuario = useUsuario();
  if (usuario.rol === rol) return <Outlet />;
  return <Navigate to={rutas.inicio(usuario.rol)} replace />;
}

/** "/" lleva al inicio del rol con sesión. */
export function RedireccionPorRol() {
  const usuario = useUsuario();
  return <Navigate to={rutas.inicio(usuario.rol)} replace />;
}
