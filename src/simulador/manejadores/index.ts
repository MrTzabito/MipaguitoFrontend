import { manejadoresAutenticacion } from "./autenticacion";
import { manejadoresPlanes, manejadoresSuscripciones, manejadoresTrabajadores } from "./catalogo";
import { manejadoresNegocios } from "./negocios";
import { manejadoresPagos } from "./pagos";
import { manejadoresValidaciones } from "./validaciones";
import { manejadoresNotificaciones, manejadoresPanel } from "./panel";

export const manejadores = [
  ...manejadoresAutenticacion,
  ...manejadoresPagos,
  ...manejadoresValidaciones,
  ...manejadoresNegocios,
  ...manejadoresPlanes,
  ...manejadoresSuscripciones,
  ...manejadoresTrabajadores,
  ...manejadoresNotificaciones,
  ...manejadoresPanel,
];
