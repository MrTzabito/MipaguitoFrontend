import type { Rol } from "../tipos/rol";

const BASE: Record<Rol, string> = { admin: "/admin", titular: "/titular", trabajador: "/trabajador" };

/** Rutas de la app. Las pantallas compartidas entre roles reciben el rol para armar la URL. */
export const rutas = {
  raiz: "/",
  login: "/login",
  recuperar: "/recuperar",
  inicio: (rol: Rol) => BASE[rol],
  pagos: (rol: Rol) => `${BASE[rol]}/pagos`,
  detallePago: (rol: Rol, id: string) => `${BASE[rol]}/pagos/${id}`,
  notificaciones: (rol: Rol) => `${BASE[rol]}/notificaciones`,
  perfil: (rol: Rol) => `${BASE[rol]}/perfil`,
  trabajador: {
    historial: "/trabajador/historial",
  },
  titular: {
    trabajadores: "/titular/trabajadores",
    suscripcion: "/titular/suscripcion",
    negocio: "/titular/negocio",
    mas: "/titular/mas",
  },
  admin: {
    titulares: "/admin/titulares",
    nuevoTitular: "/admin/titulares/nuevo",
    titular: (id: string) => `/admin/titulares/${id}`,
    editarTitular: (id: string) => `/admin/titulares/${id}/editar`,
    planes: "/admin/planes",
    suscripciones: "/admin/suscripciones",
    reportes: "/admin/reportes",
    auditoria: "/admin/auditoria",
    configuracion: "/admin/configuracion",
  },
} as const;
