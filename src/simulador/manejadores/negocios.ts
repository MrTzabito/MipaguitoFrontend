import { http, HttpResponse } from "msw";
import { sumarDias } from "@/compartido/utilidades";
import { db, type NegocioBD } from "../baseDeDatos";
import { api, error, exigir, latencia, miNegocioDto, planDe, registrarAuditoria, resumenNegocioDto } from "../servidor";

type DatosNegocioDto = Pick<NegocioBD, "nombre" | "rubro" | "distrito" | "direccion" | "ruc" | "titular">;

export const manejadoresNegocios = [
  http.get(api("/negocios"), async ({ request }) => {
    const { respuesta } = exigir(request, ["admin"]);
    if (respuesta) return respuesta;
    await latencia();
    return HttpResponse.json(db.negocios.map(resumenNegocioDto));
  }),

  // Debe ir antes de "/negocios/:id" para que "mio" no se tome como id.
  http.get(api("/negocios/mio"), async ({ request }) => {
    const { usuario, respuesta } = exigir(request, ["titular"], { exigirAcceso: false });
    if (respuesta) return respuesta;
    await latencia();
    const n = db.negocios.find((x) => x.id === usuario.negocioId);
    return n ? HttpResponse.json(miNegocioDto(n)) : error(404, "No encontramos tu negocio.");
  }),

  http.put(api("/negocios/mio"), async ({ request }) => {
    const { usuario, respuesta } = exigir(request, ["titular"], { exigirAcceso: false });
    if (respuesta) return respuesta;
    await latencia(400);
    const n = db.negocios.find((x) => x.id === usuario.negocioId);
    if (!n) return error(404, "No encontramos tu negocio.");
    const { telefono, ...datos } = (await request.json()) as Omit<DatosNegocioDto, "titular"> & { telefono: string };
    Object.assign(n, datos);
    n.titular.telefono = telefono;
    return HttpResponse.json(miNegocioDto(n));
  }),

  http.get(api("/negocios/:id"), async ({ request, params }) => {
    const { respuesta } = exigir(request, ["admin"]);
    if (respuesta) return respuesta;
    await latencia(200);
    const n = db.negocios.find((x) => x.id === params.id);
    return n ? HttpResponse.json(resumenNegocioDto(n)) : error(404, "No encontramos ese titular.");
  }),

  http.post(api("/negocios"), async ({ request }) => {
    const { usuario, respuesta } = exigir(request, ["admin"]);
    if (respuesta) return respuesta;
    await latencia(500);
    const { planId, ...datos } = (await request.json()) as DatosNegocioDto & { planId: string };
    const plan = planDe(planId);
    if (!plan?.activo) return error(422, "Ese plan ya no está disponible.");
    if (db.negocios.some((n) => n.ruc === datos.ruc)) return error(409, "Ya hay un negocio registrado con ese RUC.", "ruc_duplicado");
    const ahora = new Date();
    const n: NegocioBD = { ...datos, id: `neg-${ahora.getTime()}`, activo: true, creadoEl: ahora, cuentaYape: null };
    db.negocios.unshift(n);
    const inicio = new Date(ahora);
    inicio.setHours(0, 0, 0, 0);
    db.suscripciones.push({ id: `s-${ahora.getTime()}`, negocioId: n.id, planId: plan.id, inicio, fin: sumarDias(inicio, plan.duracion), monto: plan.precio, registradoPor: usuario.nombre });
    db.usuarios.push({ id: `u-${n.id}`, nombre: n.titular.nombre, rol: "titular", identificador: n.titular.email, contrasena: "titular123", negocioId: n.id });
    registrarAuditoria(usuario, "Registró titular", `${n.nombre} · ${n.distrito} · Plan ${plan.nombre}`, "crear");
    return HttpResponse.json(resumenNegocioDto(n), { status: 201 });
  }),

  http.patch(api("/negocios/:id/titular/contrasena"), async ({ request, params }) => {
    const { respuesta } = exigir(request, ["admin"]);
    if (respuesta) return respuesta;
    await latencia(300);
    const usuario = db.usuarios.find((u) => u.negocioId === params.id && u.rol === "titular");
    if (!usuario) return error(404, "No encontramos ese titular.");
    const { contrasena } = (await request.json()) as { contrasena: string };
    if (!contrasena || contrasena.length < 8) return error(422, "La contraseña necesita al menos 8 caracteres.");
    usuario.contrasena = contrasena;
    return new HttpResponse(null, { status: 204 });
  }),

  http.put(api("/negocios/:id"), async ({ request, params }) => {
    const { usuario, respuesta } = exigir(request, ["admin"]);
    if (respuesta) return respuesta;
    await latencia(400);
    const n = db.negocios.find((x) => x.id === params.id);
    if (!n) return error(404, "No encontramos ese titular.");
    Object.assign(n, (await request.json()) as DatosNegocioDto);
    registrarAuditoria(usuario, "Editó titular", n.nombre, "editar");
    return HttpResponse.json(resumenNegocioDto(n));
  }),

  http.patch(api("/negocios/:id/estado"), async ({ request, params }) => {
    const { usuario, respuesta } = exigir(request, ["admin"]);
    if (respuesta) return respuesta;
    await latencia(400);
    const n = db.negocios.find((x) => x.id === params.id);
    if (!n) return error(404, "No encontramos ese titular.");
    n.activo = ((await request.json()) as { activo: boolean }).activo;
    registrarAuditoria(usuario, n.activo ? "Activó titular" : "Desactivó titular", n.nombre, n.activo ? "activar" : "desactivar");
    return HttpResponse.json(resumenNegocioDto(n));
  }),
];
