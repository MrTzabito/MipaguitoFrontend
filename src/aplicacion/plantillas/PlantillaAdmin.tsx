import { useMemo, useState } from "react";
import { Outlet } from "react-router";
import { useUsuario } from "@/modulos/autenticacion";
import { estadoDeSuscripcion, useSuscripcionesPorNegocio } from "@/modulos/suscripciones";
import { rutas } from "@/compartido/constantes/rutas";
import { useAhora } from "@/compartido/hooks";
import { BotonIcono } from "@/compartido/ui";
import { BotonPerfil, EnlaceIcono, EncabezadoMovil, MenuLateral } from "./componentes/Navegacion";
import type { ItemNavegacion } from "./componentes/itemNavegacion";
import { MarcoEscritorio } from "./componentes/MarcoEscritorio";

const { admin } = rutas;

export function PlantillaAdmin() {
  const usuario = useUsuario();
  const ahora = useAhora(60_000);
  const [menu, setMenu] = useState(false);
  const suscripciones = useSuscripcionesPorNegocio();
  const vencidas = useMemo(() => (suscripciones.data ?? []).filter((s) => estadoDeSuscripcion(s.ultima, ahora) === "vencida").length, [suscripciones.data, ahora]);
  const perfil = rutas.perfil("admin");

  const sidebar = {
    items: [
      { to: rutas.inicio("admin"), label: "Dashboard", icon: "dashboard", exacta: true },
      { to: admin.titulares, label: "Titulares", icon: "store" },
      { to: admin.planes, label: "Planes", icon: "layers" },
      { to: admin.suscripciones, label: "Suscripciones", icon: "card", count: vencidas },
      { to: admin.reportes, label: "Reportes", icon: "chart" },
      { to: admin.auditoria, label: "Auditoría", icon: "history" },
    ] satisfies ItemNavegacion[],
    extra: [{ to: admin.configuracion, label: "Configuración", icon: "sliders" }] satisfies ItemNavegacion[],
    titulo: "Plataforma",
    usuario: { nombre: usuario.nombre, rol: "Administrador" },
    contadorAlerta: true,
  };

  return (
    <>
      <MarcoEscritorio
        sidebar={sidebar}
        encabezadoMovil={
          <EncabezadoMovil
            left={<BotonIcono icon="menu" label="Abrir menú" onClick={() => setMenu(true)} />}
            right={<EnlaceIcono to={perfil} icon="user" label="Perfil" />}
          />
        }
        accionesEscritorio={<BotonPerfil nombre={usuario.nombre} to={perfil} />}
      >
        <Outlet />
      </MarcoEscritorio>
      <MenuLateral open={menu} onClose={() => setMenu(false)} {...sidebar} />
    </>
  );
}
