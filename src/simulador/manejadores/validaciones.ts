import { http, HttpResponse } from "msw";
import { esCodigoSeguridad } from "@/modulos/validacion-pagos/dominio";
import { mismoDia } from "@/compartido/utilidades";
import { db, type PagoBD, type UsuarioBD } from "../baseDeDatos";
import { api, error, exigir, latencia } from "../servidor";
import { recibirPagosEnVivo } from "./pagos";

const pagoAValidarDto = (p: PagoBD) => ({ pagoId: p.id, monto: p.monto, nombrePagador: p.nombre, fecha: p.fecha.toISOString() });

const validacionDto = (p: PagoBD, u: UsuarioBD) => ({
  ...pagoAValidarDto(p),
  validadoPor: p.validacion!.nombre,
  validadoEl: p.validacion!.fecha.toISOString(),
  propia: p.validacion!.trabajadorId === u.trabajadorId,
});

/** Regla: solo pagos de hoy del negocio del trabajador. */
const pagosDeHoy = (u: UsuarioBD) => db.pagos.filter((p) => p.negocioId === u.negocioId && mismoDia(p.fecha, new Date()));

export const manejadoresValidaciones = [
  http.post(api("/validaciones"), async ({ request }) => {
    const { usuario, respuesta } = exigir(request, ["trabajador"]);
    if (respuesta) return respuesta;
    await latencia(700);
    recibirPagosEnVivo(usuario.negocioId!);
    const { codigoSeguridad, pagoId } = (await request.json()) as { codigoSeguridad: string; pagoId: string | null };
    if (!esCodigoSeguridad(codigoSeguridad)) return error(422, "El código de seguridad tiene 3 dígitos.");

    const coincidencias = pagosDeHoy(usuario).filter((p) => p.codigoSeguridad === codigoSeguridad);
    if (coincidencias.length === 0) return HttpResponse.json({ resultado: "no_encontrado" });

    const elegido = pagoId ? coincidencias.find((p) => p.id === pagoId) : undefined;
    if (pagoId && !elegido) return HttpResponse.json({ resultado: "no_encontrado" });
    const pendientes = coincidencias.filter((p) => !p.validacion);

    const aValidar = elegido ?? (pendientes.length === 1 ? pendientes[0] : undefined);
    if (!aValidar && pendientes.length > 1) return HttpResponse.json({ resultado: "varios", candidatos: pendientes.map(pagoAValidarDto) });

    const pago = aValidar ?? coincidencias[0]!;
    if (pago.validacion) return HttpResponse.json({ resultado: "ya_validado", validacion: validacionDto(pago, usuario) });

    pago.validacion = { trabajadorId: usuario.trabajadorId!, nombre: usuario.nombre, fecha: new Date() };
    return HttpResponse.json({ resultado: "validado", validacion: validacionDto(pago, usuario) });
  }),

  http.get(api("/validaciones/hoy"), async ({ request }) => {
    const { usuario, respuesta } = exigir(request, ["trabajador"]);
    if (respuesta) return respuesta;
    await latencia(250);
    const propias = pagosDeHoy(usuario)
      .filter((p) => p.validacion?.trabajadorId === usuario.trabajadorId)
      .sort((a, b) => b.validacion!.fecha.getTime() - a.validacion!.fecha.getTime());
    return HttpResponse.json(propias.map((p) => validacionDto(p, usuario)));
  }),

  http.get(api("/validaciones/:pagoId"), async ({ request, params }) => {
    const { usuario, respuesta } = exigir(request, ["trabajador"]);
    if (respuesta) return respuesta;
    await latencia(400);
    const p = pagosDeHoy(usuario).find((x) => x.id === params.pagoId && x.validacion?.trabajadorId === usuario.trabajadorId);
    return p ? HttpResponse.json(validacionDto(p, usuario)) : error(404, "No encontramos esa validación entre las tuyas de hoy.");
  }),
];
