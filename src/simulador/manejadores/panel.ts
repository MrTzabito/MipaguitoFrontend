// Notificaciones, reportes, auditoría y configuración.
import { http, HttpResponse } from "msw";
import { estadoDeSuscripcion } from "@/modulos/suscripciones/dominio";
import { sumarDias } from "@/compartido/utilidades";
import { db } from "../baseDeDatos";
import { api, exigir, latencia, planDe, ultimaSuscripcion } from "../servidor";

const MESES = ["ene.", "feb.", "mar.", "abr.", "may.", "jun.", "jul.", "ago.", "sep.", "oct.", "nov.", "dic."];

export const manejadoresNotificaciones = [
  http.get(api("/notificaciones"), async ({ request }) => {
    const { usuario, respuesta } = exigir(request, ["titular"], { exigirAcceso: false });
    if (respuesta) return respuesta;
    await latencia(200);
    return HttpResponse.json(
      db.notificaciones
        .filter((n) => n.negocioId === usuario.negocioId)
        .map((n) => ({ id: n.id, tipo: n.tipo, titulo: n.titulo, texto: n.texto, fecha: n.fecha.toISOString(), leida: n.leidaPor.has(usuario.id), pagoId: n.pagoId })),
    );
  }),

  http.patch(api("/notificaciones/:id/leida"), ({ request, params }) => {
    const { usuario, respuesta } = exigir(request, ["titular"], { exigirAcceso: false });
    if (respuesta) return respuesta;
    db.notificaciones.find((n) => n.id === params.id && n.negocioId === usuario.negocioId)?.leidaPor.add(usuario.id);
    return new HttpResponse(null, { status: 204 });
  }),

  http.post(api("/notificaciones/leer-todas"), ({ request }) => {
    const { usuario, respuesta } = exigir(request, ["titular"], { exigirAcceso: false });
    if (respuesta) return respuesta;
    db.notificaciones.filter((n) => n.negocioId === usuario.negocioId).forEach((n) => n.leidaPor.add(usuario.id));
    return new HttpResponse(null, { status: 204 });
  }),
];

function reporte(meses: number) {
  const ahora = new Date();
  const activos = db.negocios.filter((n) => n.activo);
  const ultimas = activos.map((n) => ({ n, s: ultimaSuscripcion(n.id) }));
  const estados = db.negocios.map((n) => estadoDeSuscripcion(ultimaSuscripcion(n.id), ahora));

  const ingresosPorMes = Array.from({ length: meses }, (_, i) => {
    const ref = new Date(ahora.getFullYear(), ahora.getMonth() - (meses - 1 - i), 1);
    const valor = db.suscripciones
      .filter((s) => s.inicio.getFullYear() === ref.getFullYear() && s.inicio.getMonth() === ref.getMonth())
      .reduce((t, s) => t + s.monto, 0);
    return { etiqueta: MESES[ref.getMonth()]!, valor: Math.round(valor * 100) / 100 };
  });

  const contar = (claves: string[]) =>
    Object.entries(claves.reduce<Record<string, number>>((acc, k) => ({ ...acc, [k]: (acc[k] ?? 0) + 1 }), {}))
      .sort((a, b) => b[1] - a[1])
      .map(([etiqueta, valor]) => ({ etiqueta, valor }));

  const planesActivos = db.planes.filter((p) => p.activo);
  const terminadas = db.suscripciones.filter((s) => s.fin <= ahora);
  const renovadas = terminadas.filter((s) => db.suscripciones.some((o) => o.negocioId === s.negocioId && o.inicio.getTime() === s.fin.getTime()));
  const inicioMes = new Date(ahora.getFullYear(), ahora.getMonth(), 1);

  return {
    indicadores: {
      titularesActivos: activos.length,
      titularesNuevosMes: db.negocios.filter((n) => n.creadoEl >= inicioMes).length,
      titularesNuevos90Dias: db.negocios.filter((n) => n.creadoEl >= sumarDias(ahora, -90)).length,
      suscripcionesVigentes: estados.filter((e) => e === "vigente" || e === "por_vencer").length,
      suscripcionesPorVencer: estados.filter((e) => e === "por_vencer").length,
      suscripcionesVencidas: estados.filter((e) => e === "vencida").length,
      ingresoPromedioPorTitular: Math.round((ultimas.reduce((t, { s }) => t + (s?.monto ?? 0), 0) / Math.max(1, activos.length)) * 100) / 100,
      tasaRenovacion: terminadas.length ? Math.round((renovadas.length / terminadas.length) * 100) : 0,
    },
    ingresosPorMes,
    titularesPorPlan: planesActivos.map((p) => ({ etiqueta: p.nombre, valor: ultimas.filter(({ s }) => s?.planId === p.id).length })),
    titularesPorRubro: contar(db.negocios.map((n) => n.rubro)).slice(0, 6),
    planes: planesActivos.map((p) => ({ id: p.id, nombre: p.nombre, precio: p.precio, titulares: ultimas.filter(({ s }) => s && planDe(s.planId)?.id === p.id).length })),
  };
}

export const manejadoresPanel = [
  http.get(api("/reportes/plataforma"), async ({ request }) => {
    const { respuesta } = exigir(request, ["admin"]);
    if (respuesta) return respuesta;
    await latencia(350);
    const meses = Number(new URL(request.url).searchParams.get("meses")) === 3 ? 3 : 6;
    return HttpResponse.json(reporte(meses));
  }),

  http.get(api("/auditoria"), async ({ request }) => {
    const { respuesta } = exigir(request, ["admin"]);
    if (respuesta) return respuesta;
    await latencia(200);
    const limite = Number(new URL(request.url).searchParams.get("limite")) || undefined;
    return HttpResponse.json(db.auditoria.slice(0, limite).map((a) => ({ ...a, fecha: a.fecha.toISOString() })));
  }),

  http.get(api("/configuracion"), async ({ request }) => {
    const { respuesta } = exigir(request, ["admin"]);
    if (respuesta) return respuesta;
    await latencia(200);
    return HttpResponse.json(configuracionDto());
  }),

  http.patch(api("/configuracion"), async ({ request }) => {
    const { respuesta } = exigir(request, ["admin"]);
    if (respuesta) return respuesta;
    await latencia(400);
    const cambios = (await request.json()) as Partial<{ soporte: typeof db.configuracion.soporte; diasAvisoVencimiento: 3 | 5 | 7; avisos: { porVencer: boolean; vencida: boolean; titularNuevo: boolean } }>;
    if (cambios.soporte) db.configuracion.soporte = cambios.soporte;
    if (cambios.diasAvisoVencimiento) db.configuracion.diasAviso = cambios.diasAvisoVencimiento;
    if (cambios.avisos) db.configuracion.avisos = cambios.avisos;
    return HttpResponse.json(configuracionDto());
  }),
];

function configuracionDto() {
  const c = db.configuracion;
  return {
    soporte: c.soporte,
    diasAvisoVencimiento: c.diasAviso,
    diasGracia: 0,
    avisos: { porVencer: c.avisos.porVencer, vencida: c.avisos.vencida, titularNuevo: c.avisos.titularNuevo },
    administradores: c.administradores,
  };
}
