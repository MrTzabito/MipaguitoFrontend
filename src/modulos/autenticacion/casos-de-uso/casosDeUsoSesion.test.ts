import { describe, expect, it, vi } from "vitest";
import { ErrorApi } from "@/compartido/lib/http";
import type { AlmacenToken, RepositorioAutenticacion, Usuario } from "../dominio";
import { crearCasosDeUsoSesion } from "./casosDeUsoSesion";

const usuario: Usuario = { id: "u-1", nombre: "Rosa Mamani", rol: "titular", identificador: "rosa@correo.pe" };

function almacenEnMemoria(inicial: string | null = null): AlmacenToken {
  let token = inicial;
  return { leer: () => token, guardar: (t) => void (token = t), borrar: () => void (token = null) };
}

const repositorio = (parcial: Partial<RepositorioAutenticacion>): RepositorioAutenticacion => ({
  iniciarSesion: vi.fn(),
  obtenerUsuarioActual: vi.fn(),
  cerrarSesion: vi.fn(async () => undefined),
  cambiarContrasena: vi.fn(),
  refrescarSesion: vi.fn(),
  solicitarCodigoRecuperacion: vi.fn(),
  verificarCodigoRecuperacion: vi.fn(),
  restablecerContrasena: vi.fn(),
  ...parcial,
});

describe("sesión", () => {
  it("guarda el token al iniciar sesión", async () => {
    const almacen = almacenEnMemoria();
    const casos = crearCasosDeUsoSesion({ repositorio: repositorio({ iniciarSesion: vi.fn(async () => ({ token: "tk", usuario })) }), almacenToken: almacen });
    await expect(casos.iniciarSesion({ usuario: " rosa@correo.pe ", contrasena: "x" })).resolves.toEqual(usuario);
    expect(almacen.leer()).toBe("tk");
  });

  it("no consulta al servidor si no hay token guardado", async () => {
    const obtenerUsuarioActual = vi.fn();
    const casos = crearCasosDeUsoSesion({ repositorio: repositorio({ obtenerUsuarioActual }), almacenToken: almacenEnMemoria() });
    await expect(casos.restaurarSesion()).resolves.toBeNull();
    expect(obtenerUsuarioActual).not.toHaveBeenCalled();
  });

  it("descarta un token vencido", async () => {
    const almacen = almacenEnMemoria("viejo");
    const casos = crearCasosDeUsoSesion({
      repositorio: repositorio({ obtenerUsuarioActual: vi.fn(async () => Promise.reject(new ErrorApi("expiró", "no_autorizado", 401))) }),
      almacenToken: almacen,
    });
    await expect(casos.restaurarSesion()).resolves.toBeNull();
    expect(almacen.leer()).toBeNull();
  });

  it("conserva el token si el error es de conexión", async () => {
    const almacen = almacenEnMemoria("vigente");
    const casos = crearCasosDeUsoSesion({
      repositorio: repositorio({ obtenerUsuarioActual: vi.fn(async () => Promise.reject(new ErrorApi("sin red", "sin_conexion"))) }),
      almacenToken: almacen,
    });
    await expect(casos.restaurarSesion()).rejects.toThrow("sin red");
    expect(almacen.leer()).toBe("vigente");
  });

  it("cierra la sesión local aunque el servidor falle", async () => {
    const almacen = almacenEnMemoria("tk");
    const casos = crearCasosDeUsoSesion({ repositorio: repositorio({ cerrarSesion: vi.fn(async () => Promise.reject(new Error("500"))) }), almacenToken: almacen });
    await expect(casos.cerrarSesion()).rejects.toThrow();
    expect(almacen.leer()).toBeNull();
  });
});
