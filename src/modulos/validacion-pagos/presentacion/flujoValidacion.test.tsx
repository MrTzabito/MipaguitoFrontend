import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { beforeEach, describe, expect, it } from "vitest";
import { ProveedoresApp } from "@/aplicacion/proveedores/ProveedoresApp";
import { definicionRutas } from "@/aplicacion/rutas/definicionRutas";
import { db, type PagoBD } from "@/simulador/baseDeDatos";
import { sumarDias } from "@/compartido/utilidades";

const CODIGO = "777";
const esperar = { timeout: 4000 };

function pago(id: string, monto: number, fecha = new Date()): PagoBD {
  return { id, negocioId: "neg-001", monto, nombre: "Carmen Quispe", codigoSeguridad: CODIGO, fecha, validacion: null };
}

async function abrir(ruta = "/trabajador") {
  localStorage.setItem("mp.token", "mock.u-t-1");
  render(
    <ProveedoresApp>
      <RouterProvider router={createMemoryRouter(definicionRutas, { initialEntries: [ruta] })} />
    </ProveedoresApp>,
  );
  return screen.findByLabelText("Código de seguridad del cliente", {}, esperar);
}

describe("el trabajador valida un pago con el código de seguridad", () => {
  beforeEach(() => {
    // Ningún otro pago de los datos de prueba debe compartir el código.
    db.pagos = db.pagos.filter((p) => p.codigoSeguridad !== CODIGO);
  });

  it("valida el pago y no deja validarlo dos veces", async () => {
    db.pagos.unshift(pago("p-test", 18.5));
    await userEvent.type(await abrir(), CODIGO);
    expect(await screen.findByRole("heading", { name: "¡Pago validado! Puedes entregar" }, esperar)).toBeInTheDocument();
    expect(screen.getByText("S/ 18.50")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Validar otro pago" }));
    await userEvent.type(screen.getByLabelText("Código de seguridad del cliente"), CODIGO);
    expect(await screen.findByRole("heading", { name: "Este pago ya fue validado" }, esperar)).toBeInTheDocument();
    expect(screen.getByText(/Lo validaste tú/)).toBeInTheDocument();
  });

  it("si nadie pagó con ese código, avisa que no entregue", async () => {
    await userEvent.type(await abrir(), CODIGO);
    expect(await screen.findByRole("heading", { name: "No encontramos ese pago" }, esperar)).toBeInTheDocument();
  });

  it("no acepta pagos de días anteriores", async () => {
    db.pagos.unshift(pago("p-ayer", 30, sumarDias(new Date(), -1)));
    await userEvent.type(await abrir(), CODIGO);
    expect(await screen.findByRole("heading", { name: "No encontramos ese pago" }, esperar)).toBeInTheDocument();
  });

  it("si dos pagos de hoy tienen el mismo código, deja elegir el correcto", async () => {
    db.pagos.unshift(pago("p-a", 10), pago("p-b", 25));
    await userEvent.type(await abrir(), CODIGO);
    expect(await screen.findByRole("heading", { name: "Hay 2 pagos con ese código" }, esperar)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /S\/ 25\.00/ }));
    expect(await screen.findByRole("heading", { name: "¡Pago validado! Puedes entregar" }, esperar)).toBeInTheDocument();
    expect(db.pagos.find((p) => p.id === "p-b")?.validacion?.nombre).toBe("Kevin Huamán Ríos");
    expect(db.pagos.find((p) => p.id === "p-a")?.validacion).toBeNull();
  });

  it("lo validado aparece en su historial para el cierre de caja", async () => {
    db.pagos.unshift({ ...pago("p-hist", 42), validacion: { trabajadorId: "t-1", nombre: "Kevin Huamán Ríos", fecha: new Date() } });
    localStorage.setItem("mp.token", "mock.u-t-1");
    render(
      <ProveedoresApp>
        <RouterProvider router={createMemoryRouter(definicionRutas, { initialEntries: ["/trabajador/historial"] })} />
      </ProveedoresApp>,
    );
    expect(await screen.findByRole("heading", { name: "Mis validaciones de hoy" }, esperar)).toBeInTheDocument();
    expect((await screen.findAllByText("S/ 42.00", {}, esperar))[0]).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Confirmar cierre de caja con el sistema" })).toBeInTheDocument();
  });
});
