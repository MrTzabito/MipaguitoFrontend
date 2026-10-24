import { describe, expect, it } from "vitest";
import { estadoDeSuscripcion, estadoDelPeriodo, periodoDeRenovacion, resumirSuscripciones, type Suscripcion } from "./suscripcion";

const ahora = new Date(2026, 9, 22, 12);
const dia = (d: number) => new Date(2026, 9, d);
const plan = { id: "plan-negocio", nombre: "Negocio", precio: 49.9, maxTrabajadores: 5 };
const sus = (id: string, inicio: Date, fin: Date): Suscripcion => ({ id, negocioId: "neg-1", plan, inicio, fin, monto: 49.9, registradoPor: "Admin" });

describe("vigencia de la suscripción", () => {
  it("avisa 'por vencer' dentro de los 5 días previos", () => {
    expect(estadoDeSuscripcion({ fin: dia(30) }, ahora)).toBe("vigente");
    expect(estadoDeSuscripcion({ fin: dia(26) }, ahora)).toBe("por_vencer");
    expect(estadoDeSuscripcion({ fin: dia(22) }, ahora)).toBe("vencida");
    expect(estadoDeSuscripcion(undefined, ahora)).toBe("sin_plan");
  });

  it("clasifica cada periodo del historial", () => {
    expect(estadoDelPeriodo({ inicio: dia(1), fin: dia(10) }, ahora)).toBe("terminada");
    expect(estadoDelPeriodo({ inicio: dia(10), fin: dia(30) }, ahora)).toBe("en_curso");
    expect(estadoDelPeriodo({ inicio: dia(30), fin: dia(60) }, ahora)).toBe("programada");
  });
});

describe("renovación", () => {
  it("si se adelanta, empieza cuando termina la actual (no se pierden días)", () => {
    const r = periodoDeRenovacion({ fin: dia(25) }, 30, ahora);
    expect(r.adelantada).toBe(true);
    expect(r.inicio).toEqual(dia(25));
    expect(r.fin).toEqual(new Date(2026, 10, 24));
  });

  it("si ya venció, empieza hoy", () => {
    const r = periodoDeRenovacion({ fin: dia(10) }, 30, ahora);
    expect(r.adelantada).toBe(false);
    expect(r.inicio).toEqual(dia(22));
  });

  it("separa el periodo actual de una renovación adelantada", () => {
    const actual = sus("s-2", dia(10), dia(25));
    const proxima = sus("s-3", dia(25), new Date(2026, 10, 24));
    const r = resumirSuscripciones([sus("s-1", new Date(2026, 8, 10), dia(10)), proxima, actual], ahora);
    expect(r.actual?.id).toBe("s-2");
    expect(r.proxima?.id).toBe("s-3");
    expect(r.ultima?.id).toBe("s-3");
    expect(r.historial.map((s) => s.id)).toEqual(["s-3", "s-2", "s-1"]);
  });
});
