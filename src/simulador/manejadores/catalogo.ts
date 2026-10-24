// Planes, suscripciones y trabajadores.
import { http, HttpResponse } from "msw";
import { periodoDeRenovacion } from "@/modulos/suscripciones/dominio";
import { formatSoles } from "@/compartido/utilidades";
import { db, type PlanBD } from "../baseDeDatos";
import { api, error, exigir, latencia, planDe, planDto, planResumenDto, registrarAuditoria, suscripcionDto, ultimaSuscripcion } from "../servidor";

type DatosPlanDto = { nombre: string; precio: number; maxTrabajadores: number; descripcion: string };
type TrabajadorDatos = { nombre: string; telefono: string; usuario: string; claveTemporal?: string };

const trabajadorDto = (t: (typeof db.trabajadores)[number]) => ({
  id: t.id, nombre: t.nombre, telefono: t.telefono, usuario: t.usuario, activo: t.activo, ultimoAcceso: t.ultimoAcceso?.toISOString() ?? null,
});

function cupoDe(negocioId: string) {
  const plan = planDe(ultimaSuscripcion(negocioId)?.planId ?? "");
  return { maximo: plan?.maxTrabajadores ?? 0, plan: plan?.nombre ?? "—" };
}

const usuarioOcupado = (usuario: string, excepto?: string) =>
  db.usuarios.some((u) => u.identificador === usuario && u.trabajadorId !== excepto);

export const manejadoresPlanes = [
  http.get(api("/planes"), async ({ request }) => {
    const { respuesta } = exigir(request, ["admin"]);
    if (respuesta) return respuesta;
    await latencia(200);
    return HttpResponse.json(db.planes.map(planDto));
  }),

  http.post(api("/planes"), async ({ request }) => {
    const { usuario, respuesta } = exigir(request, ["admin"]);
    if (respuesta) return respuesta;
    await latencia(400);
    const d = (await request.json()) as DatosPlanDto;
    const plan: PlanBD = { id: `plan-${Date.now()}`, nombre: d.nombre, precio: d.precio, maxTrabajadores: d.maxTrabajadores, descripcion: d.descripcion, duracion: 30, activo: true };
    db.planes.push(plan);
    registrarAuditoria(usuario, "Creó plan", `${plan.nombre} · ${plan.maxTrabajadores} trabajadores · ${formatSoles(plan.precio)}`, "crear");
    return HttpResponse.json(planDto(plan), { status: 201 });
  }),

  http.put(api("/planes/:id"), async ({ request, params }) => {
    const { usuario, respuesta } = exigir(request, ["admin"]);
    if (respuesta) return respuesta;
    await latencia(400);
    const plan = planDe(String(params.id));
    if (!plan) return error(404, "No encontramos ese plan.");
    const d = (await request.json()) as DatosPlanDto;
    Object.assign(plan, { nombre: d.nombre, precio: d.precio, maxTrabajadores: d.maxTrabajadores, descripcion: d.descripcion });
    registrarAuditoria(usuario, "Editó plan", `${plan.nombre} · ${plan.maxTrabajadores} trabajadores · ${formatSoles(plan.precio)}`, "editar");
    return HttpResponse.json(planDto(plan));
  }),

  http.patch(api("/planes/:id/estado"), async ({ request, params }) => {
    const { usuario, respuesta } = exigir(request, ["admin"]);
    if (respuesta) return respuesta;
    await latencia(300);
    const plan = planDe(String(params.id));
    if (!plan) return error(404, "No encontramos ese plan.");
    plan.activo = ((await request.json()) as { activo: boolean }).activo;
    registrarAuditoria(usuario, plan.activo ? "Activó plan" : "Desactivó plan", plan.nombre, plan.activo ? "activar" : "desactivar");
    return HttpResponse.json(planDto(plan));
  }),
];

export const manejadoresSuscripciones = [
  http.get(api("/suscripciones/mias"), async ({ request }) => {
    const { usuario, respuesta } = exigir(request, ["titular"], { exigirAcceso: false });
    if (respuesta) return respuesta;
    await latencia(200);
    return HttpResponse.json(db.suscripciones.filter((s) => s.negocioId === usuario.negocioId).map(suscripcionDto));
  }),

  http.get(api("/suscripciones/por-negocio"), async ({ request }) => {
    const { respuesta } = exigir(request, ["admin"]);
    if (respuesta) return respuesta;
    await latencia();
    return HttpResponse.json(
      db.negocios.map((n) => {
        const ultima = ultimaSuscripcion(n.id);
        const plan = ultima && planDe(ultima.planId);
        return {
          negocio: { id: n.id, nombre: n.nombre, titular: n.titular.nombre, activo: n.activo },
          plan: plan ? planResumenDto(plan) : null,
          ultima: ultima ? { inicio: ultima.inicio.toISOString(), fin: ultima.fin.toISOString() } : null,
        };
      }),
    );
  }),

  http.get(api("/suscripciones"), async ({ request }) => {
    const { respuesta } = exigir(request, ["admin"]);
    if (respuesta) return respuesta;
    await latencia(200);
    const negocioId = new URL(request.url).searchParams.get("negocioId");
    return HttpResponse.json(db.suscripciones.filter((s) => s.negocioId === negocioId).map(suscripcionDto));
  }),

  http.post(api("/suscripciones"), async ({ request }) => {
    const { usuario, respuesta } = exigir(request, ["admin"]);
    if (respuesta) return respuesta;
    await latencia(500);
    const { negocioId, planId } = (await request.json()) as { negocioId: string; planId: string };
    const negocio = db.negocios.find((n) => n.id === negocioId);
    const plan = planDe(planId);
    if (!negocio || !plan?.activo) return error(422, "Revisa el negocio y el plan elegidos.");
    if (!negocio.activo) return error(409, "Activa el titular antes de renovar.");
    const { inicio, fin } = periodoDeRenovacion(ultimaSuscripcion(negocio.id), plan.duracion, new Date());
    const s = { id: `s-${Date.now()}`, negocioId: negocio.id, planId: plan.id, inicio, fin, monto: plan.precio, registradoPor: usuario.nombre };
    db.suscripciones.push(s);
    registrarAuditoria(usuario, "Renovó suscripción", `${negocio.nombre} · Plan ${plan.nombre} · ${plan.duracion} días`, "renovar");
    return HttpResponse.json(suscripcionDto(s), { status: 201 });
  }),
];

export const manejadoresTrabajadores = [
  http.get(api("/trabajadores"), async ({ request }) => {
    const { usuario, respuesta } = exigir(request, ["titular"], { exigirAcceso: false });
    if (respuesta) return respuesta;
    await latencia(200);
    const negocioId = usuario.negocioId!;
    return HttpResponse.json({ trabajadores: db.trabajadores.filter((t) => t.negocioId === negocioId).map(trabajadorDto), cupo: cupoDe(negocioId) });
  }),

  http.post(api("/trabajadores"), async ({ request }) => {
    const { usuario, respuesta } = exigir(request, ["titular"]);
    if (respuesta) return respuesta;
    await latencia(500);
    const negocioId = usuario.negocioId!;
    const d = (await request.json()) as TrabajadorDatos;
    const cupo = cupoDe(negocioId);
    if (db.trabajadores.filter((t) => t.negocioId === negocioId && t.activo).length >= cupo.maximo) {
      return error(409, `Tu plan permite ${cupo.maximo} trabajadores activos.`, "limite_trabajadores");
    }
    if (usuarioOcupado(d.usuario)) return error(409, "Ese usuario ya existe. Prueba con otro.", "usuario_duplicado");
    const t = { id: `t-${Date.now()}`, negocioId, nombre: d.nombre, telefono: d.telefono, usuario: d.usuario, activo: true, ultimoAcceso: null };
    db.trabajadores.push(t);
    db.usuarios.push({ id: `u-${t.id}`, nombre: t.nombre, rol: "trabajador", identificador: t.usuario, contrasena: d.claveTemporal ?? "", negocioId, trabajadorId: t.id });
    return HttpResponse.json(trabajadorDto(t), { status: 201 });
  }),

  http.put(api("/trabajadores/:id"), async ({ request, params }) => {
    const { usuario, respuesta } = exigir(request, ["titular"]);
    if (respuesta) return respuesta;
    await latencia(400);
    const t = db.trabajadores.find((x) => x.id === params.id && x.negocioId === usuario.negocioId);
    if (!t) return error(404, "No encontramos a ese trabajador.");
    const d = (await request.json()) as TrabajadorDatos;
    if (usuarioOcupado(d.usuario, t.id)) return error(409, "Ese usuario ya existe. Prueba con otro.", "usuario_duplicado");
    Object.assign(t, { nombre: d.nombre, telefono: d.telefono, usuario: d.usuario });
    const cuenta = db.usuarios.find((u) => u.trabajadorId === t.id);
    if (cuenta) Object.assign(cuenta, { nombre: t.nombre, identificador: t.usuario });
    return HttpResponse.json(trabajadorDto(t));
  }),

  http.patch(api("/trabajadores/:id/contrasena"), async ({ request, params }) => {
    const { usuario, respuesta } = exigir(request, ["titular"]);
    if (respuesta) return respuesta;
    await latencia(300);
    const trabajador = db.trabajadores.find((t) => t.id === params.id && t.negocioId === usuario.negocioId);
    if (!trabajador) return error(404, "No encontramos a ese trabajador.");
    const { contrasena } = (await request.json()) as { contrasena: string };
    if (!contrasena || contrasena.length < 6) return error(422, "La contraseña necesita al menos 6 caracteres.");
    const cuenta = db.usuarios.find((u) => u.trabajadorId === trabajador.id);
    if (cuenta) cuenta.contrasena = contrasena;
    return new HttpResponse(null, { status: 204 });
  }),

  http.patch(api("/trabajadores/:id/estado"), async ({ request, params }) => {
    const { usuario, respuesta } = exigir(request, ["titular"]);
    if (respuesta) return respuesta;
    await latencia(300);
    const t = db.trabajadores.find((x) => x.id === params.id && x.negocioId === usuario.negocioId);
    if (!t) return error(404, "No encontramos a ese trabajador.");
    const { activo } = (await request.json()) as { activo: boolean };
    const cupo = cupoDe(t.negocioId);
    if (activo && !t.activo && db.trabajadores.filter((x) => x.negocioId === t.negocioId && x.activo).length >= cupo.maximo) {
      return error(409, `Tu plan permite ${cupo.maximo} trabajadores activos.`, "limite_trabajadores");
    }
    t.activo = activo;
    return HttpResponse.json(trabajadorDto(t));
  }),
];
