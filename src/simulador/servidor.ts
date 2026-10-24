// Utilidades del backend simulado: sesión por token, errores al estilo FastAPI y DTOs.
import { delay, HttpResponse } from "msw";
import { estadoDeSuscripcion } from "@/modulos/suscripciones/dominio";
import { entorno } from "@/compartido/configuracion/entorno";
import { db, type NegocioBD, type PagoBD, type PlanBD, type SuscripcionBD, type UsuarioBD } from "./baseDeDatos";

export const api = (ruta: string) => `${entorno.apiUrl}${ruta}`;

/** Latencia realista para ver estados de carga, sin hacer lenta la demo. */
export const latencia = (ms = 250) => delay(import.meta.env.MODE === "test" ? 0 : ms);

export const error = (status: number, mensaje: string, codigo?: string) =>
  HttpResponse.json({ detail: codigo ? { code: codigo, message: mensaje } : mensaje }, { status });

export const tokenDe = (u: UsuarioBD) => `mock.${u.id}`;

export function usuarioDeRequest(request: Request) {
  const token = request.headers.get("Authorization")?.replace(/^Bearer\s+/i, "");
  return db.usuarios.find((u) => tokenDe(u) === token);
}

export const negocioDe = (u: UsuarioBD) => (u.negocioId ? db.negocios.find((n) => n.id === u.negocioId) : undefined);

export const ultimaSuscripcion = (negocioId: string) =>
  db.suscripciones.filter((s) => s.negocioId === negocioId).sort((a, b) => b.fin.getTime() - a.fin.getTime())[0];

export function accesoDelNegocio(n: NegocioBD, ahora = new Date()) {
  if (!n.activo) return "cuenta_suspendida" as const;
  const estado = estadoDeSuscripcion(ultimaSuscripcion(n.id), ahora);
  return estado === "vencida" || estado === "sin_plan" ? ("suscripcion_vencida" as const) : ("activo" as const);
}

type Guardia = { usuario: UsuarioBD; respuesta?: undefined } | { usuario?: undefined; respuesta: Response };

/** Valida el token y el rol. Para titular y trabajador, también que el negocio tenga acceso. */
export function exigir(request: Request, roles: UsuarioBD["rol"][], { exigirAcceso = true } = {}): Guardia {
  const usuario = usuarioDeRequest(request);
  if (!usuario) return { respuesta: error(401, "Tu sesión terminó. Vuelve a entrar.") };
  if (!roles.includes(usuario.rol)) return { respuesta: error(403, "No tienes permiso para hacer esto.") };
  const n = negocioDe(usuario);
  if (exigirAcceso && n) {
    const acceso = accesoDelNegocio(n);
    if (acceso !== "activo") return { respuesta: error(403, "Tu negocio no tiene acceso ahora.", acceso) };
  }
  return { usuario };
}

export function registrarAuditoria(usuario: UsuarioBD, accion: string, detalle: string, tipo: (typeof db.auditoria)[number]["tipo"]) {
  db.auditoria.unshift({ id: `a-${Date.now()}-${Math.random()}`, usuario: usuario.nombre, accion, detalle, fecha: new Date(), tipo });
}

/* ---------- DTOs (camelCase, fechas ISO, como la API actual) ---------- */

export const usuarioDto = (u: UsuarioBD) => {
  const n = negocioDe(u);
  return {
    id: u.id,
    nombre: u.nombre,
    rol: u.rol,
    identificador: u.identificador,
    negocio: n ? { id: n.id, nombre: n.nombre, acceso: accesoDelNegocio(n), suscripcionVenceEl: ultimaSuscripcion(n.id)?.fin.toISOString() ?? null } : null,
  };
};

export const pagoDto = (p: PagoBD) => ({
  id: p.id, nombrePagador: p.nombre, codigoSeguridad: p.codigoSeguridad, monto: p.monto, fecha: p.fecha.toISOString(),
  validacion: p.validacion ? { validadoPor: p.validacion.nombre, validadoEl: p.validacion.fecha.toISOString() } : null,
});

const titularesActivosDePlan = (planId: string) => db.negocios.filter((n) => n.activo && ultimaSuscripcion(n.id)?.planId === planId).length;

export const planDto = (p: PlanBD) => ({
  id: p.id, nombre: p.nombre, precio: p.precio, maxTrabajadores: p.maxTrabajadores, duracionDias: p.duracion, activo: p.activo,
  descripcion: p.descripcion, titularesActivos: titularesActivosDePlan(p.id),
});

export const planResumenDto = (p: PlanBD) => ({ id: p.id, nombre: p.nombre, precio: p.precio, maxTrabajadores: p.maxTrabajadores });

export const planDe = (planId: string) => db.planes.find((p) => p.id === planId);

export const suscripcionDto = (s: SuscripcionBD) => ({
  id: s.id, negocioId: s.negocioId, plan: planResumenDto(planDe(s.planId)!), inicio: s.inicio.toISOString(), fin: s.fin.toISOString(),
  monto: s.monto, registradoPor: s.registradoPor,
});

export const trabajadoresActivosDe = (negocioId: string) =>
  db.trabajadores.some((t) => t.negocioId === negocioId)
    ? db.trabajadores.filter((t) => t.negocioId === negocioId && t.activo).length
    : (db.trabajadoresPorNegocio[negocioId] ?? 0);

const negocioBaseDto = (n: NegocioBD) => ({
  id: n.id, nombre: n.nombre, rubro: n.rubro, distrito: n.distrito, direccion: n.direccion, ruc: n.ruc, titular: { ...n.titular },
  activo: n.activo, creadoEl: n.creadoEl.toISOString(),
});

export const resumenNegocioDto = (n: NegocioBD) => {
  const ultima = ultimaSuscripcion(n.id);
  const plan = ultima && planDe(ultima.planId);
  return {
    ...negocioBaseDto(n),
    plan: plan ? planResumenDto(plan) : null,
    ultimaSuscripcion: ultima ? { inicio: ultima.inicio.toISOString(), fin: ultima.fin.toISOString() } : null,
    trabajadoresActivos: trabajadoresActivosDe(n.id),
  };
};

export const miNegocioDto = (n: NegocioBD) => ({
  ...negocioBaseDto(n),
  cuentaYape: n.cuentaYape ? { celularEnmascarado: n.cuentaYape.celular, titularCuenta: n.cuentaYape.titular, conectada: true } : null,
});
