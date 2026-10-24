import { http, HttpResponse } from "msw";
import { coincideConBusqueda, type EstadoPago } from "@/modulos/pagos/dominio";
import { formatSoles } from "@/compartido/utilidades";
import { db, nuevoPagoSimulado } from "../baseDeDatos";
import { api, error, exigir, latencia, pagoDto } from "../servidor";

const CADA_CUANTO_LLEGA_UN_PAGO_MS = 25_000;

/** Simula que el celular del dueño capta pagos Yape nuevos mientras alguien usa la app. */
export function recibirPagosEnVivo(negocioId: string) {
  const ahora = new Date();
  if (ahora.getTime() - db.ultimoPagoEnVivo < CADA_CUANTO_LLEGA_UN_PAGO_MS || !db.pagos.some((p) => p.negocioId === negocioId)) return;
  registrarPagoNuevo(negocioId, ahora);
}

/** Un cliente yapea: el pago queda registrado y el titular recibe la notificación. */
export function registrarPagoNuevo(negocioId: string, ahora = new Date()) {
  db.ultimoPagoEnVivo = ahora.getTime();
  const p = nuevoPagoSimulado(negocioId, ahora);
  db.pagos.unshift(p);
  db.notificaciones.unshift({
    id: `n-${p.id}`, negocioId, tipo: "pago_nuevo", titulo: `Pago nuevo: ${formatSoles(p.monto)}`, texto: `De ${p.nombre} · Código ${p.codigoSeguridad}`,
    fecha: ahora, pagoId: p.id, leidaPor: new Set(),
  });
  return p;
}

/** Solo el titular consulta los pagos del negocio; el trabajador usa /validaciones. */
export const manejadoresPagos = [
  http.get(api("/pagos"), async ({ request }) => {
    const { usuario, respuesta } = exigir(request, ["titular"]);
    if (respuesta) return respuesta;
    await latencia(300);
    const negocioId = usuario.negocioId!;
    recibirPagosEnVivo(negocioId);

    const params = new URL(request.url).searchParams;
    const desde = params.get("desde");
    const hasta = params.get("hasta");
    const estado = params.get("estado") as EstadoPago | null;
    const q = params.get("q");
    const limite = Number(params.get("limite")) || undefined;

    const resultado = db.pagos.filter(
      (p) =>
        p.negocioId === negocioId &&
        (!desde || p.fecha >= new Date(desde)) &&
        (!hasta || p.fecha <= new Date(hasta)) &&
        (!estado || (estado === "validado") === !!p.validacion) &&
        (!q || coincideConBusqueda({ codigoSeguridad: p.codigoSeguridad, monto: p.monto, pagador: p.nombre ?? "" }, q)),
    );
    return HttpResponse.json(resultado.slice(0, limite).map(pagoDto));
  }),

  http.get(api("/pagos/:id"), async ({ request, params }) => {
    const { usuario, respuesta } = exigir(request, ["titular"]);
    if (respuesta) return respuesta;
    await latencia(150);
    const p = db.pagos.find((x) => x.id === params.id && x.negocioId === usuario.negocioId);
    return p ? HttpResponse.json(pagoDto(p)) : error(404, "No encontramos ese pago.");
  }),
];
