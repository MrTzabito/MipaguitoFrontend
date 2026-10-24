import type { CuentaDePrueba } from "@/modulos/autenticacion";

/** Cuentas del backend simulado. Solo se muestran en el login cuando VITE_USE_MOCKS=true. */
export const CUENTAS_DE_PRUEBA: CuentaDePrueba[] = [
  { etiqueta: "Trabajador", usuario: "kevin.huaman", contrasena: "trabajador123" },
  { etiqueta: "Titular", usuario: "rosa@correo.pe", contrasena: "titular123" },
  { etiqueta: "Administrador", usuario: "miguel@mipaguito.pe", contrasena: "admin1234" },
  { etiqueta: "Titular · vencida", usuario: "elena@correo.pe", contrasena: "titular123" },
  { etiqueta: "Titular · suspendida", usuario: "karina@correo.pe", contrasena: "titular123" },
];
