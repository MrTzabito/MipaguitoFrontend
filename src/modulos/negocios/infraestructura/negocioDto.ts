import type { DatosMiNegocio, DatosNegocio, MiNegocio, Negocio, RegistroNegocio, ResumenNegocio } from "../dominio";

type NegocioBaseDto = {
  id: string;
  nombre: string;
  rubro: string;
  distrito: string;
  direccion: string;
  ruc: string;
  titular?: { nombre: string; telefono: string; email: string };
  /** El endpoint `negocios/mio` del backend nuevo expone estos datos directamente. */
  telefono?: string;
  celular?: string;
  email?: string;
  correo?: string;
  titular_nombre?: string;
  titularNombre?: string;
  titular_telefono?: string;
  titularTelefono?: string;
  titular_email?: string;
  titularEmail?: string;
  activo: boolean;
  creado_el?: string;
  creadoEl?: string;
  fecha_creacion?: string;
  fechaCreacion?: string;
  fecha_registro?: string;
  fechaRegistro?: string;
};

export type ResumenNegocioDto = NegocioBaseDto & {
  plan: { id: string; nombre: string; precio: number; maxTrabajadores?: number; max_trabajadores?: number } | null;
  ultimaSuscripcion?: { inicio: string; fin: string } | null;
  trabajadoresActivos?: number;
  /** Compatibilidad temporal con respuestas anteriores. */
  ultima_suscripcion?: { inicio: string; fin: string } | null;
  trabajadores_activos?: number;
};

export type MiNegocioDto = NegocioBaseDto & {
  cuentaYape?: CuentaYapeDto | null;
  /** Compatibilidad temporal con respuestas anteriores. */
  cuenta_yape?: CuentaYapeDto | null;
};

type CuentaYapeDto = {
  celularEnmascarado?: string;
  titularCuenta?: string;
  celular_enmascarado?: string;
  titular_cuenta?: string;
  conectada: boolean;
};

const fechaValida = (fecha?: string) => {
  if (!fecha) return undefined;
  const valor = new Date(fecha);
  return Number.isNaN(valor.getTime()) ? undefined : valor;
};

const aNegocio = (dto: NegocioBaseDto): Negocio => ({
  id: dto.id,
  nombre: dto.nombre,
  rubro: dto.rubro,
  distrito: dto.distrito,
  direccion: dto.direccion,
  ruc: dto.ruc,
  titular: dto.titular ?? {
    nombre: dto.titular_nombre ?? dto.titularNombre ?? "",
    telefono: dto.telefono ?? dto.celular ?? dto.titular_telefono ?? dto.titularTelefono ?? "",
    email: dto.email ?? dto.correo ?? dto.titular_email ?? dto.titularEmail ?? "",
  },
  activo: dto.activo,
  creadoEl: fechaValida(dto.creado_el ?? dto.creadoEl ?? dto.fecha_creacion ?? dto.fechaCreacion ?? dto.fecha_registro ?? dto.fechaRegistro),
});

export const aResumenNegocio = (dto: ResumenNegocioDto): ResumenNegocio => ({
  ...aNegocio(dto),
  plan: dto.plan ? { id: dto.plan.id, nombre: dto.plan.nombre, precio: dto.plan.precio, maxTrabajadores: dto.plan.maxTrabajadores ?? dto.plan.max_trabajadores ?? 0 } : undefined,
  ultimaSuscripcion: (dto.ultimaSuscripcion ?? dto.ultima_suscripcion)
    ? { inicio: new Date((dto.ultimaSuscripcion ?? dto.ultima_suscripcion)!.inicio), fin: new Date((dto.ultimaSuscripcion ?? dto.ultima_suscripcion)!.fin) }
    : undefined,
  trabajadoresActivos: dto.trabajadoresActivos ?? dto.trabajadores_activos ?? 0,
});

export const aMiNegocio = (dto: MiNegocioDto): MiNegocio => ({
  ...aNegocio(dto),
  cuentaYape: (dto.cuentaYape ?? dto.cuenta_yape)
    ? {
        celularEnmascarado: (dto.cuentaYape ?? dto.cuenta_yape)!.celularEnmascarado ?? (dto.cuentaYape ?? dto.cuenta_yape)!.celular_enmascarado ?? "",
        titularCuenta: (dto.cuentaYape ?? dto.cuenta_yape)!.titularCuenta ?? (dto.cuentaYape ?? dto.cuenta_yape)!.titular_cuenta ?? "",
        conectada: (dto.cuentaYape ?? dto.cuenta_yape)!.conectada,
      }
    : undefined,
});

export const aDatosNegocioDto = (d: DatosNegocio) => ({
  nombre: d.nombre,
  rubro: d.rubro,
  distrito: d.distrito,
  direccion: d.direccion,
  ruc: d.ruc,
  titular: d.titular,
});

export const aRegistroNegocioDto = (d: RegistroNegocio) => ({ ...aDatosNegocioDto(d), planId: d.planId });

export const aDatosMiNegocioDto = (d: DatosMiNegocio) => ({ ...d });
