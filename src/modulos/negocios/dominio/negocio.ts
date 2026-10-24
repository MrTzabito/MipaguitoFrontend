import { estadoDeSuscripcion, type PlanDeSuscripcion } from "@/modulos/suscripciones/dominio";
import { normalizar } from "@/compartido/utilidades";

export type DatosTitular = { nombre: string; telefono: string; email: string };

export type Negocio = {
  id: string;
  nombre: string;
  rubro: string;
  distrito: string;
  direccion: string;
  ruc: string;
  titular: DatosTitular;
  /** Un negocio desactivado no puede ver pagos, aunque su suscripción esté vigente. */
  activo: boolean;
  creadoEl?: Date;
};

/** Lo que ve el administrador en el listado de titulares. */
export type ResumenNegocio = Negocio & {
  plan?: PlanDeSuscripcion;
  ultimaSuscripcion?: { inicio: Date; fin: Date };
  trabajadoresActivos: number;
};

export type CuentaYape = { celularEnmascarado: string; titularCuenta: string; conectada: boolean };

/** Lo que ve el titular de su propio negocio. */
export type MiNegocio = Negocio & { cuentaYape?: CuentaYape };

type DatosBase = Pick<Negocio, "nombre" | "rubro" | "distrito" | "direccion" | "ruc">;
export type DatosNegocio = DatosBase & { titular: DatosTitular };
export type RegistroNegocio = DatosNegocio & { planId: string };
export type DatosMiNegocio = DatosBase & { telefono: string };
export type Dispositivo = { id: string; nombre: string; celularEnmascarado?: string; activo: boolean; ultimoUso?: Date };
export type NuevoDispositivo = { nombre: string; celularEnmascarado?: string; titularCuenta?: string };
export type DispositivoCreado = { id: string; token: string };
export type CambioContrasenaTitular = { id: string; nuevaContrasena: string };

export type FiltroEstadoNegocio = "todos" | "activos" | "por_vencer" | "vencidas" | "suspendidos";
export type FiltrosNegocios = { texto: string; estado: FiltroEstadoNegocio; planId: string | "todos" };

function cumpleEstado(n: ResumenNegocio, filtro: FiltroEstadoNegocio, ahora: Date) {
  switch (filtro) {
    case "todos":
      return true;
    case "activos":
      return n.activo;
    case "suspendidos":
      return !n.activo;
    case "por_vencer":
      return estadoDeSuscripcion(n.ultimaSuscripcion, ahora) === "por_vencer";
    case "vencidas":
      return estadoDeSuscripcion(n.ultimaSuscripcion, ahora) === "vencida";
  }
}

export function filtrarNegocios(negocios: ResumenNegocio[], { texto, estado, planId }: FiltrosNegocios, ahora: Date) {
  const termino = normalizar(texto.trim());
  return negocios.filter(
    (n) =>
      (!termino || normalizar(`${n.nombre} ${n.titular.nombre} ${n.distrito} ${n.ruc}`).includes(termino)) &&
      (planId === "todos" || n.plan?.id === planId) &&
      cumpleEstado(n, estado, ahora),
  );
}

/** Negocios con suscripción por vencer o vencida, los más urgentes primero. */
export function negociosQueRequierenAtencion(negocios: ResumenNegocio[], ahora: Date) {
  return negocios
    .filter((n) => estadoDeSuscripcion(n.ultimaSuscripcion, ahora) !== "vigente")
    .sort((a, b) => (a.ultimaSuscripcion?.fin.getTime() ?? 0) - (b.ultimaSuscripcion?.fin.getTime() ?? 0));
}

export interface NegociosRepositorio {
  listar(): Promise<ResumenNegocio[]>;
  obtener(id: string): Promise<ResumenNegocio>;
  registrar(datos: RegistroNegocio): Promise<ResumenNegocio>;
  cambiarContrasenaTitular(datos: CambioContrasenaTitular): Promise<void>;
  actualizar(id: string, datos: DatosNegocio): Promise<ResumenNegocio>;
  cambiarEstado(id: string, activo: boolean): Promise<ResumenNegocio>;
  obtenerMio(): Promise<MiNegocio>;
  actualizarMio(datos: DatosMiNegocio): Promise<MiNegocio>;
  listarDispositivos(): Promise<Dispositivo[]>;
  vincularDispositivo(datos: NuevoDispositivo): Promise<DispositivoCreado>;
  desvincularDispositivo(id: string): Promise<void>;
}
