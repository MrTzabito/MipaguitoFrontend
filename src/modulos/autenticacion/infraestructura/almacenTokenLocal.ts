import type { AlmacenToken } from "../dominio";

const CLAVE = "mp.token";

/** localStorage puede no estar disponible (modo privado, políticas del navegador). */
export const almacenTokenLocal: AlmacenToken = {
  leer() {
    try {
      return localStorage.getItem(CLAVE);
    } catch {
      return null;
    }
  },
  guardar(token) {
    try {
      localStorage.setItem(CLAVE, token);
    } catch {
      /* la sesión dura hasta recargar */
    }
  },
  borrar() {
    try {
      localStorage.removeItem(CLAVE);
    } catch {
      /* nada que borrar */
    }
  },
};
