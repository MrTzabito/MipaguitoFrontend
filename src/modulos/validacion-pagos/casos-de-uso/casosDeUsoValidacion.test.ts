import { describe, expect, it, vi } from "vitest";
import { cierreDeCaja, CodigoSeguridadInvalido, type Validacion, type ValidacionesRepositorio } from "../dominio";
import { crearCasosDeUsoValidacion } from "./casosDeUsoValidacion";

const validacion = (monto: number): Validacion => ({
  id: `p-${monto}`, monto, pagador: "Rosa Mamani", fecha: new Date(), validadoPor: "Kevin", validadoEl: new Date(), propia: true,
});

const repositorio = (): ValidacionesRepositorio => ({
  validar: vi.fn(async () => ({ tipo: "no_encontrado" as const })),
  listarMiasDeHoy: vi.fn(async () => [validacion(10), validacion(12.5)]),
  confirmar: vi.fn(),
});

describe("validación por código de seguridad", () => {
  it("no consulta al sistema si el código no tiene 3 dígitos", async () => {
    const repo = repositorio();
    const casos = crearCasosDeUsoValidacion(repo);
    await expect(casos.validarCodigo("12")).rejects.toBeInstanceOf(CodigoSeguridadInvalido);
    await expect(casos.validarCodigo("1234")).rejects.toBeInstanceOf(CodigoSeguridadInvalido);
    expect(repo.validar).not.toHaveBeenCalled();
  });

  it("limpia espacios y guiones que escriba el trabajador", async () => {
    const repo = repositorio();
    await crearCasosDeUsoValidacion(repo).validarCodigo(" 4-8 2 ");
    expect(repo.validar).toHaveBeenCalledWith("482");
  });

  it("al elegir entre varios pagos envía cuál eligió", async () => {
    const repo = repositorio();
    await crearCasosDeUsoValidacion(repo).elegirPago("482", "p-7");
    expect(repo.validar).toHaveBeenCalledWith("482", "p-7");
  });

  it("el cierre de caja suma solo lo que validó el trabajador", async () => {
    const r = await crearCasosDeUsoValidacion(repositorio()).confirmarCierreDeCaja();
    expect(r).toMatchObject({ cantidad: 2, total: 22.5 });
    expect(cierreDeCaja([])).toEqual({ cantidad: 0, total: 0 });
  });
});
