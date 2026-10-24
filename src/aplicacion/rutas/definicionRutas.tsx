import type { ComponentType } from "react";
import type { RouteObject } from "react-router";
import { PaginaInicioSesion, PaginaPerfil, PaginaRecuperarContrasena } from "@/modulos/autenticacion";
import { CUENTAS_DE_PRUEBA } from "@/simulador/cuentasDePrueba";
import { entorno } from "@/compartido/configuracion/entorno";
import { rutas } from "@/compartido/constantes/rutas";
import { ErrorDeRuta, NoEncontrado } from "./PaginasDeError";
import { PantallaCarga, RutaProtegida } from "./RutaProtegida";
import { RedireccionPorRol, GuardiaRol } from "./GuardiaRol";

/** Carga diferida: cada feature viaja en su propio chunk (el trabajador no descarga el panel admin). */
function pagina<M>(importar: () => Promise<M>, exportacion: keyof M & string) {
  return async () => ({ Component: (await importar())[exportacion] as ComponentType });
}

const pagos = () => import("@/modulos/pagos");
const inicio = () => import("@/modulos/inicio");
const notificaciones = () => import("@/modulos/notificaciones");
const negocios = () => import("@/modulos/negocios");
const suscripciones = () => import("@/modulos/suscripciones");
const validacion = () => import("@/modulos/validacion-pagos");

/** El trabajador no ve los pagos del negocio: solo valida códigos y ve su propio historial. */
const rutasTitularPagos = (): RouteObject[] => [
  { path: "pagos", lazy: pagina(pagos, "PaginaPagos") },
  { path: "pagos/:id", lazy: pagina(pagos, "PaginaDetallePago") },
  { path: "notificaciones", lazy: pagina(notificaciones, "PaginaNotificaciones") },
  { path: "perfil", element: <PaginaPerfil /> },
];

const rutasApp: RouteObject[] = [
  { path: rutas.login, element: <PaginaInicioSesion cuentasDePrueba={entorno.usaMocks ? CUENTAS_DE_PRUEBA : undefined} /> },
  { path: rutas.recuperar, element: <PaginaRecuperarContrasena /> },
  {
    element: <RutaProtegida />,
    children: [
      { index: true, element: <RedireccionPorRol /> },
      {
        path: "trabajador",
        element: <GuardiaRol rol="trabajador" />,
        children: [
          {
            lazy: pagina(() => import("../plantillas/PlantillaTrabajador"), "PlantillaTrabajador"),
            children: [
              { index: true, lazy: pagina(validacion, "PaginaValidarPago") },
              { path: "historial", lazy: pagina(validacion, "PaginaMisValidaciones") },
              { path: "perfil", element: <PaginaPerfil /> },
            ],
          },
        ],
      },
      {
        path: "titular",
        element: <GuardiaRol rol="titular" />,
        children: [
          {
            lazy: pagina(() => import("../plantillas/PlantillaTitular"), "PlantillaTitular"),
            children: [
              { index: true, lazy: pagina(inicio, "PaginaInicioTitular") },
              { path: "trabajadores", lazy: pagina(() => import("@/modulos/trabajadores"), "PaginaTrabajadores") },
              { path: "suscripcion", lazy: pagina(suscripciones, "PaginaMiSuscripcion") },
              { path: "negocio", lazy: pagina(negocios, "PaginaMiNegocio") },
              { path: "mas", lazy: pagina(() => import("../plantillas/PaginaMas"), "PaginaMas") },
              ...rutasTitularPagos(),
            ],
          },
        ],
      },
      {
        path: "admin",
        element: <GuardiaRol rol="admin" />,
        children: [
          {
            lazy: pagina(() => import("../plantillas/PlantillaAdmin"), "PlantillaAdmin"),
            children: [
              { index: true, lazy: pagina(inicio, "PaginaPanelAdmin") },
              { path: "titulares", lazy: pagina(negocios, "PaginaNegocios") },
              { path: "titulares/nuevo", lazy: pagina(negocios, "PaginaFormularioNegocio") },
              { path: "titulares/:id", lazy: pagina(negocios, "PaginaDetalleNegocio") },
              { path: "titulares/:id/editar", lazy: pagina(negocios, "PaginaFormularioNegocio") },
              { path: "planes", lazy: pagina(() => import("@/modulos/planes"), "PaginaPlanes") },
              { path: "suscripciones", lazy: pagina(suscripciones, "PaginaSuscripciones") },
              { path: "reportes", lazy: pagina(() => import("@/modulos/reportes"), "PaginaReportes") },
              { path: "auditoria", lazy: pagina(() => import("@/modulos/auditoria"), "PaginaAuditoria") },
              { path: "configuracion", lazy: pagina(() => import("@/modulos/configuracion"), "PaginaConfiguracion") },
              { path: "perfil", element: <PaginaPerfil /> },
            ],
          },
        ],
      },
    ],
  },
  { path: "*", element: <NoEncontrado /> },
];

/** Árbol completo de rutas; lo usa Enrutador y también las pruebas (con un router en memoria). */
export const definicionRutas: RouteObject[] = [{ errorElement: <ErrorDeRuta />, hydrateFallbackElement: <PantallaCarga />, children: rutasApp }];
