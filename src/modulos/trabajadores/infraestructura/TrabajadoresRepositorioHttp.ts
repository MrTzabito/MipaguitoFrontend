import type { AxiosInstance } from "axios";
import type { CambioContrasenaTrabajador, DatosTrabajador, Equipo, NuevoTrabajador, Trabajador, TrabajadoresRepositorio } from "../dominio";

type TrabajadorDto = { id: string; nombre: string; telefono: string; usuario: string; activo: boolean; ultimoAcceso?: string | null; ultimo_acceso?: string | null };
type EquipoDto = { trabajadores: TrabajadorDto[]; cupo: { maximo: number; plan: string } };

const aTrabajador = (dto: TrabajadorDto): Trabajador => ({
  id: dto.id,
  nombre: dto.nombre,
  telefono: dto.telefono,
  usuario: dto.usuario,
  activo: dto.activo,
  ultimoAcceso: (dto.ultimoAcceso ?? dto.ultimo_acceso) ? new Date(dto.ultimoAcceso ?? dto.ultimo_acceso!) : undefined,
});

export class TrabajadoresRepositorioHttp implements TrabajadoresRepositorio {
  constructor(private readonly http: AxiosInstance) {}

  async obtenerEquipo(): Promise<Equipo> {
    const { data } = await this.http.get<EquipoDto>("/trabajadores");
    return { trabajadores: data.trabajadores.map(aTrabajador), cupo: data.cupo };
  }

  async agregar({ claveTemporal, ...datos }: NuevoTrabajador): Promise<Trabajador> {
    const { data } = await this.http.post<TrabajadorDto>("/trabajadores", { ...datos, claveTemporal });
    return aTrabajador(data);
  }

  async cambiarContrasena({ id, contrasena }: CambioContrasenaTrabajador): Promise<void> {
    await this.http.patch(`/trabajadores/${id}/contrasena`, { contrasena });
  }

  async actualizar(id: string, datos: DatosTrabajador): Promise<Trabajador> {
    const { data } = await this.http.put<TrabajadorDto>(`/trabajadores/${id}`, datos);
    return aTrabajador(data);
  }

  async cambiarEstado(id: string, activo: boolean): Promise<Trabajador> {
    const { data } = await this.http.patch<TrabajadorDto>(`/trabajadores/${id}/estado`, { activo });
    return aTrabajador(data);
  }
}
