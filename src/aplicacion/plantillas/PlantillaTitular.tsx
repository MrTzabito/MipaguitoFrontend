import { useUsuario } from "@/modulos/autenticacion";
import { useNotificacionesSinLeer } from "@/modulos/notificaciones";
import { ProveedorPagosEnVivo } from "@/modulos/pagos";
import { rutas } from "@/compartido/constantes/rutas";
import { ContenidoDelNegocio } from "./componentes/AreaProtegida";
import { BotonNotificaciones, BotonPerfil, NavegacionInferior, EncabezadoMovil } from "./componentes/Navegacion";
import type { ItemNavegacion } from "./componentes/itemNavegacion";
import { MarcoEscritorio } from "./componentes/MarcoEscritorio";

const { titular } = rutas;

export function PlantillaTitular() {
  const usuario = useUsuario();
  const sinLeer = useNotificacionesSinLeer();
  const notificaciones = rutas.notificaciones("titular");
  const perfil = rutas.perfil("titular");

  const principal: ItemNavegacion[] = [
    { to: rutas.inicio("titular"), label: "Inicio", icon: "home", exacta: true },
    { to: rutas.pagos("titular"), label: "Mis pagos", icon: "receipt" },
    { to: titular.trabajadores, label: "Trabajadores", icon: "users" },
    { to: titular.suscripcion, label: "Mi suscripción", icon: "card" },
    { to: notificaciones, label: "Notificaciones", icon: "bell", count: sinLeer },
    { to: titular.negocio, label: "Mi negocio", icon: "store" },
  ];
  const movil: ItemNavegacion[] = [
    { to: rutas.inicio("titular"), label: "Inicio", icon: "home", exacta: true },
    { to: rutas.pagos("titular"), label: "Pagos", icon: "receipt" },
    { to: titular.trabajadores, label: "Equipo", icon: "users" },
    { to: titular.mas, label: "Más", icon: "menu", tambienEn: [titular.suscripcion, notificaciones, titular.negocio, perfil] },
  ];

  return (
    <ProveedorPagosEnVivo>
      <MarcoEscritorio
        sidebar={{
          items: principal,
          extra: [{ to: perfil, label: "Perfil y seguridad", icon: "shield" }],
          titulo: "Mi negocio",
          usuario: { nombre: usuario.nombre, rol: "Titular" },
        }}
        encabezadoMovil={<EncabezadoMovil right={<BotonNotificaciones sinLeer={sinLeer} to={notificaciones} />} />}
        accionesEscritorio={
          <>
            <BotonNotificaciones sinLeer={sinLeer} to={notificaciones} />
            <BotonPerfil nombre={usuario.nombre} to={perfil} />
          </>
        }
        navegacionMovil={<NavegacionInferior items={movil} />}
      >
        <ContenidoDelNegocio />
      </MarcoEscritorio>
    </ProveedorPagosEnVivo>
  );
}
