// Base de datos en memoria del backend simulado. Datos ficticios: nada aquí es un pago real.
import type { Rol } from "@/compartido/tipos";
import { sumarDias } from "@/compartido/utilidades";

export type PagoBD = {
  id: string; negocioId: string; nombre: string | null;
  /** Código de seguridad de 3 dígitos que muestra el Yape del cliente. */
  codigoSeguridad: string;
  monto: number; fecha: Date;
  validacion: { trabajadorId: string; nombre: string; fecha: Date } | null;
};
export type PlanBD = { id: string; nombre: string; precio: number; maxTrabajadores: number; duracion: number; activo: boolean; descripcion: string };
export type NegocioBD = {
  id: string; nombre: string; rubro: string; distrito: string; direccion: string; ruc: string; activo: boolean; creadoEl: Date;
  titular: { nombre: string; telefono: string; email: string };
  cuentaYape: { celular: string; titular: string } | null;
};
export type SuscripcionBD = { id: string; negocioId: string; planId: string; inicio: Date; fin: Date; monto: number; registradoPor: string };
export type TrabajadorBD = { id: string; negocioId: string; nombre: string; telefono: string; usuario: string; activo: boolean; ultimoAcceso: Date | null };
export type UsuarioBD = { id: string; nombre: string; rol: Rol; identificador: string; contrasena: string; negocioId: string | null; trabajadorId?: string };
export type NotificacionBD = {
  id: string; negocioId: string; tipo: "pago_nuevo" | "suscripcion" | "acceso";
  titulo: string; texto: string; fecha: Date; pagoId: string | null; leidaPor: Set<string>;
};
export type AuditoriaBD = { id: string; usuario: string; accion: string; detalle: string; fecha: Date; tipo: "crear" | "editar" | "renovar" | "desactivar" | "activar" | "acceso" };

// PRNG determinista para que la demo se vea igual en cada carga.
let semilla = 20261022;
const rnd = () => {
  semilla = (semilla * 1664525 + 1013904223) % 4294967296;
  return semilla / 4294967296;
};
const elegir = <T>(xs: readonly T[]) => xs[Math.floor(rnd() * xs.length)]!;

const NOMBRES = [
  "Rosa Mamani", "Luis Paredes", "Carmen Quispe", "Jorge Villanueva", "Milagros Huamán", "Pedro Condori", "Ana Flores", "Juan Carlos Rojas",
  "Yesenia Ccahuana", "Miguel Chávez", "Lucía Ramos", "Diego Salazar", "Elena Torres", "Wilmer Apaza", "Patricia Gutiérrez", "Renzo Vargas",
  "Sofía Mendoza", "Óscar Livia", "Karina Espinoza", "Héctor Cárdenas", "Fiorella Ponce", "Julio Huaranga", "Mariela Sánchez", "Brayan Cusi",
];
const MONTOS = [2.5, 3.8, 4.5, 5, 6.2, 7.5, 8, 9.9, 10, 12.5, 14, 15.8, 18, 20, 22.5, 25, 28.9, 32, 35, 45, 48.5, 60, 80, 120];

const codigoSeguridad = () => String(Math.floor(rnd() * 1000)).padStart(3, "0");

const VALIDADORES = [{ trabajadorId: "t-1", nombre: "Kevin Huamán Ríos" }, { trabajadorId: "t-2", nombre: "Jhon Ccori Mendoza" }];

export const NEGOCIO_DEMO = "neg-001";
export const ADMIN_PRINCIPAL = "Miguel Ramírez";

function generarPagos(negocioId: string, ahora: Date): PagoBD[] {
  const fechas: Date[] = [];
  const inicioHoy = new Date(ahora);
  inicioHoy.setHours(7, 0, 0, 0);
  let t = new Date(ahora.getTime() - 45_000);
  while (t > inicioHoy && fechas.length < 26) {
    fechas.push(new Date(t));
    t = new Date(t.getTime() - (8 + rnd() * 34) * 60_000);
  }
  for (let d = 1; d <= 30; d++) {
    const n = 14 + Math.floor(rnd() * 14);
    for (let i = 0; i < n; i++) {
      const f = sumarDias(ahora, -d);
      f.setHours(7 + Math.floor(rnd() * 14), Math.floor(rnd() * 60), Math.floor(rnd() * 60), 0);
      fechas.push(f);
    }
  }
  fechas.sort((a, b) => b.getTime() - a.getTime());
  // Los 3 pagos más recientes siguen pendientes (el cliente aún no muestra su código); el resto ya se entregó.
  return fechas.map((fecha, i) => ({
    id: `p-${i}`, negocioId, monto: elegir(MONTOS), nombre: rnd() < 0.08 ? null : elegir(NOMBRES),
    codigoSeguridad: codigoSeguridad(), fecha,
    validacion: i < 3 ? null : { ...elegir(VALIDADORES), fecha: new Date(fecha.getTime() + (1 + rnd() * 3) * 60_000) },
  }));
}

export function nuevoPagoSimulado(negocioId: string, ahora: Date): PagoBD {
  return {
    id: `p-live-${ahora.getTime()}`, negocioId, monto: elegir(MONTOS), nombre: elegir(NOMBRES),
    codigoSeguridad: codigoSeguridad(), fecha: ahora, validacion: null,
  };
}

const PLANES: PlanBD[] = [
  { id: "plan-basico", nombre: "Básico", precio: 19.9, maxTrabajadores: 1, duracion: 30, activo: true, descripcion: "Para puestos con una sola persona atendiendo." },
  { id: "plan-bodega", nombre: "Bodega", precio: 29.9, maxTrabajadores: 2, duracion: 30, activo: true, descripcion: "La bodega del barrio con dos turnos." },
  { id: "plan-negocio", nombre: "Negocio", precio: 49.9, maxTrabajadores: 5, duracion: 30, activo: true, descripcion: "Tiendas, pollerías y minimarkets." },
  { id: "plan-cadena", nombre: "Cadena", precio: 119.9, maxTrabajadores: 15, duracion: 30, activo: true, descripcion: "Varios locales o mucho personal." },
  { id: "plan-piloto", nombre: "Piloto 2025", precio: 0, maxTrabajadores: 3, duracion: 30, activo: false, descripcion: "Plan de lanzamiento, ya no se asigna." },
];

function negocio(id: string, nombre: string, rubro: string, distrito: string, titular: string, telefono: string, activo: boolean, dias: number, ahora: Date): NegocioBD {
  const email = `${titular.split(" ")[0]!.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")}@correo.pe`;
  return {
    id, nombre, rubro, distrito, direccion: "", activo, creadoEl: sumarDias(ahora, -dias),
    ruc: `10${Math.floor(40000000 + rnd() * 49999999)}${Math.floor(rnd() * 9)}`,
    titular: { nombre: titular, telefono, email },
    cuentaYape: { celular: `*** *** ${telefono.slice(-3)}`, titular: `${titular.split(" ").slice(0, 2).join(" ")} ${titular.split(" ")[2]?.[0] ?? ""}.` },
  };
}

export function crearBaseDeDatos(ahora = new Date()) {
  semilla = 20261022;

  const negocios: NegocioBD[] = [
    negocio(NEGOCIO_DEMO, "Bodega Doña Rosa", "Bodega", "San Juan de Lurigancho", "Rosa Mamani Quispe", "987 654 321", true, 240, ahora),
    negocio("neg-002", "Pollería El Buen Sabor", "Pollería", "Comas", "Julio Quispe Rojas", "954 221 870", true, 190, ahora),
    negocio("neg-003", "Minimarket Santa Anita", "Minimarket", "Ate", "Elena Torres Vílchez", "912 448 106", true, 170, ahora),
    negocio("neg-004", "Juguería La Huaracina", "Juguería", "Breña", "Nancy Huerta Salas", "945 870 223", true, 160, ahora),
    negocio("neg-005", "Ferretería Don Lucho", "Ferretería", "Villa El Salvador", "Luis Apaza Condori", "976 330 512", true, 150, ahora),
    negocio("neg-006", "Panadería San Martín", "Panadería", "Los Olivos", "Martín Ccori Puma", "933 018 447", true, 130, ahora),
    negocio("neg-007", "Librería Arcoíris", "Librería", "Surquillo", "Patricia Lozano Ríos", "998 701 334", true, 120, ahora),
    negocio("neg-008", "Cevichería El Muelle", "Cevichería", "Chorrillos", "Raúl Chumpitaz Vera", "961 552 098", true, 90, ahora),
    negocio("neg-009", "Botica Salud Total", "Botica", "Independencia", "Karina Rivas León", "924 116 785", false, 80, ahora),
    negocio("neg-010", "Puesto 48 Mercado Unicachi", "Abarrotes", "Puente Piedra", "Wilmer Huanca Mamani", "987 004 219", true, 60, ahora),
    negocio("neg-011", "Café Rumi", "Cafetería", "Barranco", "Sofía Ugarte Paz", "955 640 381", true, 30, ahora),
    negocio("neg-012", "Tienda Mi Chabelita", "Bodega", "San Martín de Porres", "Isabel Cárdenas Soto", "913 287 640", true, 12, ahora),
  ];
  negocios[0]!.direccion = "Av. Próceres de la Independencia 1820";

  // [negocio, plan, días desde que empezó el periodo actual] → vence a los 30 días
  const actuales: [string, string, number][] = [
    [NEGOCIO_DEMO, "plan-negocio", 12], ["neg-002", "plan-bodega", 27], ["neg-003", "plan-negocio", 32], ["neg-004", "plan-basico", 5],
    ["neg-005", "plan-bodega", 15], ["neg-006", "plan-negocio", 20], ["neg-007", "plan-basico", 29], ["neg-008", "plan-cadena", 8],
    ["neg-009", "plan-bodega", 45], ["neg-010", "plan-basico", 2], ["neg-011", "plan-bodega", 25], ["neg-012", "plan-basico", 12],
  ];
  const suscripciones: SuscripcionBD[] = [];
  let sid = 1;
  for (const [negocioId, planId, desde] of actuales) {
    const plan = PLANES.find((p) => p.id === planId)!;
    const n = negocios.find((x) => x.id === negocioId)!;
    const inicioActual = sumarDias(ahora, -desde);
    inicioActual.setHours(0, 0, 0, 0);
    const previos = Math.min(5, Math.floor((ahora.getTime() - n.creadoEl.getTime()) / (30 * 86_400_000)));
    for (let k = previos; k >= 0; k--) {
      const ini = sumarDias(inicioActual, -30 * k);
      suscripciones.push({ id: `s-${sid++}`, negocioId, planId, inicio: ini, fin: sumarDias(ini, 30), monto: plan.precio, registradoPor: negocioId === "neg-011" && k === 0 ? "Andrea Salas" : ADMIN_PRINCIPAL });
    }
  }

  const minutos = (m: number) => new Date(ahora.getTime() - m * 60_000);
  const trabajadores: TrabajadorBD[] = [
    { id: "t-1", negocioId: NEGOCIO_DEMO, nombre: "Kevin Huamán Ríos", telefono: "987 112 304", usuario: "kevin.huaman", activo: true, ultimoAcceso: minutos(2) },
    { id: "t-2", negocioId: NEGOCIO_DEMO, nombre: "Jhon Ccori Mendoza", telefono: "956 448 210", usuario: "jhon.ccori", activo: true, ultimoAcceso: sumarDias(ahora, -1) },
    { id: "t-3", negocioId: NEGOCIO_DEMO, nombre: "Lucía Paredes Soto", telefono: "956 112 408", usuario: "lucia.paredes", activo: false, ultimoAcceso: sumarDias(ahora, -19) },
  ];
  // Los demás negocios tienen trabajadores, pero sin datos de detalle en la demo.
  const trabajadoresPorNegocio: Record<string, number> = { "neg-002": 2, "neg-003": 3, "neg-004": 1, "neg-005": 1, "neg-006": 4, "neg-007": 1, "neg-008": 9, "neg-009": 1, "neg-010": 1, "neg-011": 2, "neg-012": 1 };

  const usuarios: UsuarioBD[] = [
    { id: "u-admin", nombre: ADMIN_PRINCIPAL, rol: "admin", identificador: "miguel@mipaguito.pe", contrasena: "admin1234", negocioId: null },
    ...negocios.map((n): UsuarioBD => ({ id: `u-${n.id}`, nombre: n.titular.nombre, rol: "titular", identificador: n.titular.email, contrasena: "titular123", negocioId: n.id })),
    ...trabajadores.map((t): UsuarioBD => ({ id: `u-${t.id}`, nombre: t.nombre, rol: "trabajador", identificador: t.usuario, contrasena: "trabajador123", negocioId: t.negocioId, trabajadorId: t.id })),
  ];

  const pagos = generarPagos(NEGOCIO_DEMO, ahora);
  const p0 = pagos[0]!, p2 = pagos[2]!, p3 = pagos[3]!;
  const notificaciones: NotificacionBD[] = [
    { id: "n-1", negocioId: NEGOCIO_DEMO, tipo: "pago_nuevo", titulo: `Pago nuevo: S/ ${p0.monto.toFixed(2)}`, texto: `De ${p0.nombre ?? "Sin nombre"} · Código ${p0.codigoSeguridad}`, fecha: p0.fecha, pagoId: p0.id, leidaPor: new Set() },
    { id: "n-2", negocioId: NEGOCIO_DEMO, tipo: "pago_nuevo", titulo: `Pago nuevo: S/ ${p2.monto.toFixed(2)}`, texto: `De ${p2.nombre ?? "Sin nombre"} · Código ${p2.codigoSeguridad}`, fecha: p2.fecha, pagoId: p2.id, leidaPor: new Set() },
    { id: "n-3", negocioId: NEGOCIO_DEMO, tipo: "pago_nuevo", titulo: `Pago nuevo: S/ ${p3.monto.toFixed(2)}`, texto: `De ${p3.nombre ?? "Sin nombre"} · Código ${p3.codigoSeguridad}`, fecha: p3.fecha, pagoId: p3.id, leidaPor: new Set(usuarios.map((u) => u.id)) },
    { id: "n-4", negocioId: NEGOCIO_DEMO, tipo: "suscripcion", titulo: "Renovamos tu suscripción", texto: "Plan Negocio por 30 días. Gracias por seguir con MiPaguito.", fecha: sumarDias(ahora, -12), pagoId: null, leidaPor: new Set(usuarios.map((u) => u.id)) },
    { id: "n-5", negocioId: NEGOCIO_DEMO, tipo: "acceso", titulo: "Nuevo inicio de sesión", texto: "Kevin Huamán entró desde un celular Android.", fecha: sumarDias(ahora, -1), pagoId: null, leidaPor: new Set(usuarios.map((u) => u.id)) },
  ];

  const auditoria: AuditoriaBD[] = [
    { id: "a-1", usuario: ADMIN_PRINCIPAL, accion: "Renovó suscripción", detalle: "Tienda Mi Chabelita · Plan Básico · 30 días", fecha: minutos(35), tipo: "renovar" },
    { id: "a-2", usuario: "Andrea Salas", accion: "Editó titular", detalle: "Café Rumi · cambió teléfono", fecha: minutos(140), tipo: "editar" },
    { id: "a-3", usuario: ADMIN_PRINCIPAL, accion: "Desactivó titular", detalle: "Botica Salud Total · falta de pago", fecha: minutos(60 * 26), tipo: "desactivar" },
    { id: "a-4", usuario: ADMIN_PRINCIPAL, accion: "Creó plan", detalle: "Cadena · 15 trabajadores · S/ 119.90", fecha: minutos(60 * 50), tipo: "crear" },
    { id: "a-5", usuario: "Andrea Salas", accion: "Registró titular", detalle: "Tienda Mi Chabelita · San Martín de Porres", fecha: minutos(60 * 24 * 12), tipo: "crear" },
    { id: "a-6", usuario: ADMIN_PRINCIPAL, accion: "Inició sesión", detalle: "Chrome · Windows · Lima", fecha: minutos(60 * 24 * 12 + 30), tipo: "acceso" },
    { id: "a-7", usuario: ADMIN_PRINCIPAL, accion: "Activó titular", detalle: "Puesto 48 Mercado Unicachi", fecha: minutos(60 * 24 * 14), tipo: "activar" },
  ];

  const configuracion = {
    soporte: { correo: "soporte@mipaguito.pe", whatsapp: "987 000 111" },
    diasAviso: 5 as 3 | 5 | 7,
    avisos: { porVencer: true, vencida: true, titularNuevo: false },
    administradores: [
      { nombre: ADMIN_PRINCIPAL, email: "miguel@mipaguito.pe", cargo: "Dueño" },
      { nombre: "Andrea Salas", email: "andrea@mipaguito.pe", cargo: "Comercial" },
    ],
  };

  return {
    negocios, planes: PLANES.map((p) => ({ ...p })), suscripciones, trabajadores, trabajadoresPorNegocio, usuarios, pagos, notificaciones, auditoria, configuracion,
    /** Último pago "en vivo" generado, para simular que llegan solos. */
    ultimoPagoEnVivo: ahora.getTime(),
    /** Códigos de recuperación de contraseña: identificador → código. */
    codigosRecuperacion: new Map<string, string>(),
  };
}

export type BaseDeDatos = ReturnType<typeof crearBaseDeDatos>;

export let db: BaseDeDatos = crearBaseDeDatos();

/** Para pruebas: vuelve al estado inicial. */
export function reiniciarBaseDeDatos(ahora?: Date) {
  db = crearBaseDeDatos(ahora);
}
