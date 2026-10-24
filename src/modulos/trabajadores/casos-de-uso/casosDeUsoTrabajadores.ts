import { formatearCelular } from "@/compartido/utilidades";
import {
  cupoLleno, LimiteDeTrabajadoresAlcanzado, type CambioContrasenaTrabajador, type DatosTrabajador, type Equipo, type NuevoTrabajador, type Trabajador, type TrabajadoresRepositorio,
} from "../dominio";

const normalizarDatos = <T extends DatosTrabajador>(d: T): T => ({ ...d, nombre: d.nombre.trim(), telefono: formatearCelular(d.telefono) });

/** El límite del plan se valida aquí para avisar antes de llamar al servidor (que también lo valida). */
export function crearCasosDeUsoTrabajadores(repositorio: TrabajadoresRepositorio) {
  return {
    obtenerEquipo: () => repositorio.obtenerEquipo(),

    async agregar(equipo: Equipo, datos: NuevoTrabajador): Promise<Trabajador> {
      if (cupoLleno(equipo)) throw new LimiteDeTrabajadoresAlcanzado(equipo.cupo);
      return repositorio.agregar(normalizarDatos(datos));
    },

    actualizar(id: string, datos: DatosTrabajador): Promise<Trabajador> {
      return repositorio.actualizar(id, normalizarDatos(datos));
    },

    cambiarContrasena(datos: CambioContrasenaTrabajador): Promise<void> {
      return repositorio.cambiarContrasena(datos);
    },

    async cambiarEstado(equipo: Equipo, trabajador: Trabajador, activo: boolean): Promise<Trabajador> {
      if (activo && !trabajador.activo && cupoLleno(equipo)) throw new LimiteDeTrabajadoresAlcanzado(equipo.cupo);
      return repositorio.cambiarEstado(trabajador.id, activo);
    },
  };
}
