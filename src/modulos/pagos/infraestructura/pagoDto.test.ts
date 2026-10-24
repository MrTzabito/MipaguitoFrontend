import { describe, expect, it } from "vitest";
import { aFiltrosPagosDto, aPago } from "./pagoDto";

describe("mapeo de pagos", () => {
  it("convierte el DTO del backend al modelo del frontend", () => {
    const pago = aPago({
      id: "p-1", monto: 12.5, nombre_pagador: null, codigo_seguridad: "482",
      fecha: "2026-10-22T15:30:00.000Z", validacion: { validado_por: "Kevin Huamán", validado_el: "2026-10-22T15:32:00.000Z" },
    });
    expect(pago).toEqual({
      id: "p-1", monto: 12.5, pagador: "Sin nombre", codigoSeguridad: "482",
      fecha: new Date("2026-10-22T15:30:00.000Z"), validacion: { validadoPor: "Kevin Huamán", validadoEl: new Date("2026-10-22T15:32:00.000Z") },
    });
  });

  it("envía las fechas de los filtros en ISO y la búsqueda como q", () => {
    expect(aFiltrosPagosDto({ desde: new Date("2026-10-22T05:00:00.000Z"), busqueda: "482" })).toEqual({
      desde: "2026-10-22T05:00:00.000Z", hasta: undefined, estado: undefined, q: "482", limite: undefined,
    });
  });
});
