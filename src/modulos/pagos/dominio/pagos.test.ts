import { describe, expect, it } from "vitest";
import { coincideConBusqueda, interpretarBusqueda } from "./busqueda";
import { nombreCortoPagador, SIN_NOMBRE, type Pago } from "./pago";
import { rangoDePeriodo } from "./periodo";
import { agruparPorDia, resumirPagos, totalesPorDia, variacionPorcentual } from "./resumen";

const ahora = new Date(2026, 9, 22, 15, 30);
const pago = (p: Partial<Pago>): Pago => ({
  id: "p", monto: 10, pagador: "Rosa Mamani", codigoSeguridad: "482", fecha: ahora, ...p,
});

describe("búsqueda de pagos", () => {
  it("reconoce montos escritos como los dice el cliente", () => {
    expect(interpretarBusqueda("S/ 12,5").monto).toBe("12.5");
    expect(interpretarBusqueda("rosa").monto).toBeUndefined();
  });

  it("encuentra por el código de seguridad", () => {
    expect(coincideConBusqueda(pago({}), "482")).toBe(true);
    expect(coincideConBusqueda(pago({}), "999")).toBe(false);
  });

  it("encuentra por monto exacto o por su inicio", () => {
    expect(coincideConBusqueda(pago({ monto: 12.5 }), "12.50")).toBe(true);
    expect(coincideConBusqueda(pago({ monto: 12.5 }), "S/ 12")).toBe(true);
  });

  it("encuentra por nombre sin importar tildes ni mayúsculas", () => {
    expect(coincideConBusqueda(pago({ pagador: "Milagros Huamán" }), "HUAMAN")).toBe(true);
  });
});

describe("reglas de pagos", () => {
  it("abrevia el nombre del pagador para listas en celular", () => {
    expect(nombreCortoPagador({ pagador: "Rosa Mamani Quispe" })).toBe("Rosa M.");
    expect(nombreCortoPagador({ pagador: SIN_NOMBRE })).toBe(SIN_NOMBRE);
    expect(nombreCortoPagador({ pagador: "Rosa" })).toBe("Rosa");
  });

  it("suma todo lo recibido y cuenta cuántos faltan validar", () => {
    const validacion = { validadoPor: "Kevin", validadoEl: ahora };
    const r = resumirPagos([pago({ monto: 10, validacion }), pago({ monto: 5 }), pago({ monto: 30, validacion }), pago({ monto: 15 })]);
    expect(r).toMatchObject({ total: 60, cantidad: 4, validados: 2, pendientes: 2, ticketPromedio: 15 });
  });

  it("agrupa por día con etiquetas Hoy y Ayer", () => {
    const ayer = new Date(2026, 9, 21, 10);
    const antes = new Date(2026, 9, 19, 10);
    const grupos = agruparPorDia([pago({ id: "1" }), pago({ id: "2" }), pago({ id: "3", fecha: ayer }), pago({ id: "4", fecha: antes })], ahora);
    expect(grupos.map((g) => [g.etiqueta, g.pagos.length])).toEqual([["Hoy", 2], ["Ayer", 1], ["lunes 19/10/2026", 1]]);
  });

  it("arma la serie de 7 días terminando en hoy", () => {
    const serie = totalesPorDia([pago({ monto: 12.4 }), pago({ monto: 8, fecha: new Date(2026, 9, 21, 9) })], ahora);
    expect(serie).toHaveLength(7);
    expect(serie.at(-1)).toEqual({ etiqueta: "hoy", valor: 12 });
    expect(serie.at(-2)).toEqual({ etiqueta: "mié", valor: 8 });
  });

  it("calcula la variación sin dividir entre cero", () => {
    expect(variacionPorcentual(150, 100)).toBe(50);
    expect(variacionPorcentual(150, 0)).toBe(0);
  });

  it("traduce el periodo 'ayer' a un rango de día completo", () => {
    const { desde, hasta } = rangoDePeriodo("ayer", ahora);
    expect(desde).toEqual(new Date(2026, 9, 21, 0, 0, 0, 0));
    expect(hasta).toEqual(new Date(2026, 9, 21, 23, 59, 59, 999));
    expect(rangoDePeriodo("todo", ahora)).toEqual({});
  });
});
