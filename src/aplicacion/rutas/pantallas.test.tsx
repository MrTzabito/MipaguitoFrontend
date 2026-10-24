import { render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it } from "vitest";
import { ProveedoresApp } from "../proveedores/ProveedoresApp";
import { definicionRutas } from "./definicionRutas";

/** Recorre cada pantalla con el router real y el backend simulado: detecta pantallas que fallan al cargar. */
const TOKENS = { admin: "mock.u-admin", titular: "mock.u-neg-001", trabajador: "mock.u-t-1", vencida: "mock.u-neg-003", suspendida: "mock.u-neg-009" } as const;

type Caso = [ruta: string, titulo: string | RegExp, contenido?: string | RegExp];

async function visitar(token: string, ruta: string) {
  localStorage.setItem("mp.token", token);
  render(
    <ProveedoresApp>
      <RouterProvider router={createMemoryRouter(definicionRutas, { initialEntries: [ruta] })} />
    </ProveedoresApp>,
  );
}

const esperar = { timeout: 4000 };

async function comprobar([ruta, titulo, contenido]: Caso, token: string) {
  await visitar(token, ruta);
  expect(await screen.findByRole("heading", { name: titulo, level: 1 }, esperar)).toBeInTheDocument();
  if (contenido) expect((await screen.findAllByText(contenido, {}, esperar))[0]).toBeInTheDocument();
  expect(screen.queryByText("Algo salió mal")).not.toBeInTheDocument();
}

describe("pantallas del administrador", () => {
  it.each<Caso>([
    ["/admin", "Dashboard", "Titulares activos"],
    ["/admin/titulares", "Titulares", "Pollería El Buen Sabor"],
    ["/admin/titulares/neg-001", "Bodega Doña Rosa", "Historial de suscripciones"],
    ["/admin/titulares/nuevo", "Nuevo titular", "Primer plan"],
    ["/admin/titulares/neg-001/editar", "Editar titular"],
    ["/admin/planes", "Planes", "Cadena"],
    ["/admin/suscripciones", "Suscripciones", "Café Rumi"],
    ["/admin/reportes", "Reportes", "Ingresos por mes"],
    ["/admin/auditoria", "Auditoría", "Renovó suscripción"],
    ["/admin/configuracion", "Configuración", "Andrea Salas"],
    ["/admin/perfil", "Perfil y seguridad", "Administrador de MiPaguito"],
  ])("%s", async (...caso) => comprobar(caso, TOKENS.admin));
});

describe("pantallas del titular", () => {
  it.each<Caso>([
    ["/titular", /^(Buenos días|Buenas tardes|Buenas noches), Rosa$/, "Recibido hoy"],
    ["/titular/pagos", "Mis pagos"],
    ["/titular/pagos/p-0", "¡Tu paguito llegó!"],
    ["/titular/trabajadores", "Trabajadores", "Kevin Huamán Ríos"],
    ["/titular/suscripcion", "Mi suscripción", "Cómo funciona"],
    ["/titular/negocio", "Mi negocio", "Cuenta Yape vinculada"],
    ["/titular/notificaciones", "Notificaciones", "Nuevo inicio de sesión"],
    ["/titular/mas", "Más", "Perfil y seguridad"],
  ])("%s", async (...caso) => comprobar(caso, TOKENS.titular));
});

describe("pantallas del trabajador", () => {
  it.each<Caso>([
    ["/trabajador", "Validar pago", /código de seguridad de 3 dígitos/],
    ["/trabajador/historial", "Mis validaciones de hoy"],
    ["/trabajador/perfil", "Perfil", "Trabajador · Bodega Doña Rosa"],
  ])("%s", async (...caso) => comprobar(caso, TOKENS.trabajador));
});

describe("negocios sin acceso", () => {
  it("con la suscripción vencida, el titular ve el aviso en lugar de sus pagos", async () => {
    await visitar(TOKENS.vencida, "/titular/pagos");
    expect(await screen.findByRole("heading", { name: "Tu suscripción venció" }, esperar)).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Mis pagos" })).not.toBeInTheDocument();
  });

  it("con la cuenta suspendida, avisa que está pausada", async () => {
    await visitar(TOKENS.suspendida, "/titular");
    expect(await screen.findByRole("heading", { name: "Tu cuenta está pausada" }, esperar)).toBeInTheDocument();
  });

  it("aunque no tenga acceso, puede entrar a su perfil para cerrar sesión", () =>
    comprobar(["/titular/perfil", "Perfil y seguridad", "Cerrar sesión"], TOKENS.suspendida));
});

describe("el trabajador no ve las ventas del negocio", () => {
  it("no puede abrir la lista de pagos", async () => {
    await visitar(TOKENS.trabajador, "/trabajador/pagos");
    expect(await screen.findByRole("heading", { name: "Esta página no existe" }, esperar)).toBeInTheDocument();
  });

  it("el backend le niega la lista de pagos aunque la pida directo", async () => {
    const respuesta = await fetch(new URL("/api/pagos", window.location.origin), { headers: { Authorization: `Bearer ${TOKENS.trabajador}` } });
    expect(respuesta.status).toBe(403);
  });
});
