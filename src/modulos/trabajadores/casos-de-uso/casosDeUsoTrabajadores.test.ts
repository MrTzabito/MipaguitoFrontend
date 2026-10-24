import { describe, expect, it, vi } from "vitest";
import { LimiteDeTrabajadoresAlcanzado, sugerirUsuario, type Equipo, type Trabajador, type TrabajadoresRepositorio } from "../dominio";
import { crearCasosDeUsoTrabajadores } from "./casosDeUsoTrabajadores";

const trabajador = (id: string, activo: boolean): Trabajador => ({ id, nombre: `T ${id}`, telefono: "987 654 321", usuario: `t.${id}`, activo });
const equipo = (activos: number, maximo: number): Equipo => ({
  trabajadores: [...Array.from({ length: activos }, (_, i) => trabajador(`a${i}`, true)), trabajador("inactivo", false)],
  cupo: { maximo, plan: "Bodega" },
});

function repositorioFalso(): TrabajadoresRepositorio {
  return {
    obtenerEquipo: vi.fn(),
    agregar: vi.fn(async (d) => ({ ...d, id: "nuevo", activo: true })),
    cambiarContrasena: vi.fn(async () => undefined),
    actualizar: vi.fn(async (id, d) => ({ ...d, id, activo: true })),
    cambiarEstado: vi.fn(async (id, activo) => ({ ...trabajador(id, activo) })),
  };
}

describe("casos de uso de trabajadores", () => {
  it("no deja activar a nadie más si el plan está lleno", async () => {
    const repo = repositorioFalso();
    const casos = crearCasosDeUsoTrabajadores(repo);
    await expect(casos.cambiarEstado(equipo(2, 2), trabajador("inactivo", false), true)).rejects.toBeInstanceOf(LimiteDeTrabajadoresAlcanzado);
    expect(repo.cambiarEstado).not.toHaveBeenCalled();
  });

  it("siempre deja desactivar, aunque el plan esté lleno", async () => {
    const repo = repositorioFalso();
    await crearCasosDeUsoTrabajadores(repo).cambiarEstado(equipo(2, 2), trabajador("a0", true), false);
    expect(repo.cambiarEstado).toHaveBeenCalledWith("a0", false);
  });

  it("normaliza nombre y celular antes de guardar", async () => {
    const repo = repositorioFalso();
    await crearCasosDeUsoTrabajadores(repo).agregar(equipo(1, 2), { nombre: "  Kevin Huamán ", telefono: "987112304", usuario: "kevin.huaman", claveTemporal: "123456" });
    expect(repo.agregar).toHaveBeenCalledWith({ nombre: "Kevin Huamán", telefono: "987 112 304", usuario: "kevin.huaman", claveTemporal: "123456" });
  });

  it("sugiere el usuario a partir del nombre", () => {
    expect(sugerirUsuario("Kevin Huamán Ríos")).toBe("kevin.huaman");
    expect(sugerirUsuario("Óscar")).toBe("oscar");
  });
});
