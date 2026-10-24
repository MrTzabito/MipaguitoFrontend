import type { AxiosInstance } from "axios";
import type { CambioContrasenaTitular, DatosMiNegocio, DatosNegocio, Dispositivo, DispositivoCreado, MiNegocio, NegociosRepositorio, NuevoDispositivo, RegistroNegocio, ResumenNegocio } from "../dominio";
import {
  aDatosMiNegocioDto, aDatosNegocioDto, aMiNegocio, aRegistroNegocioDto, aResumenNegocio, type MiNegocioDto, type ResumenNegocioDto,
} from "./negocioDto";

export class NegociosRepositorioHttp implements NegociosRepositorio {
  constructor(private readonly http: AxiosInstance) {}

  async listar(): Promise<ResumenNegocio[]> {
    const { data } = await this.http.get<ResumenNegocioDto[]>("/negocios");
    return data.map(aResumenNegocio);
  }

  async obtener(id: string): Promise<ResumenNegocio> {
    const { data } = await this.http.get<ResumenNegocioDto>(`/negocios/${id}`);
    return aResumenNegocio(data);
  }

  async registrar(datos: RegistroNegocio): Promise<ResumenNegocio> {
    const { data } = await this.http.post<ResumenNegocioDto>("/negocios", aRegistroNegocioDto(datos));
    return aResumenNegocio(data);
  }

  async cambiarContrasenaTitular({ id, nuevaContrasena }: CambioContrasenaTitular): Promise<void> {
    await this.http.patch(`/negocios/${id}/titular/contrasena`, { contrasena: nuevaContrasena });
  }

  async actualizar(id: string, datos: DatosNegocio): Promise<ResumenNegocio> {
    const { data } = await this.http.put<ResumenNegocioDto>(`/negocios/${id}`, aDatosNegocioDto(datos));
    return aResumenNegocio(data);
  }

  async cambiarEstado(id: string, activo: boolean): Promise<ResumenNegocio> {
    const { data } = await this.http.patch<ResumenNegocioDto>(`/negocios/${id}/estado`, { activo });
    return aResumenNegocio(data);
  }

  async obtenerMio(): Promise<MiNegocio> {
    const { data } = await this.http.get<MiNegocioDto>("/negocios/mio");
    return aMiNegocio(data);
  }

  async actualizarMio(datos: DatosMiNegocio): Promise<MiNegocio> {
    const { data } = await this.http.put<MiNegocioDto>("/negocios/mio", aDatosMiNegocioDto(datos));
    return aMiNegocio(data);
  }

  async listarDispositivos(): Promise<Dispositivo[]> {
    const { data } = await this.http.get<{ id: string | number; nombre: string; celularEnmascarado?: string; activo: boolean; ultimoUso?: string }[]>("/dispositivos");
    return data.map((d) => ({ id: String(d.id), nombre: d.nombre, celularEnmascarado: d.celularEnmascarado, activo: d.activo, ultimoUso: d.ultimoUso ? new Date(d.ultimoUso) : undefined }));
  }

  async vincularDispositivo(datos: NuevoDispositivo): Promise<DispositivoCreado> {
    const { data } = await this.http.post<{ id: string | number; token?: string; dispositivoToken?: string }>("/dispositivos", datos);
    const token = data.dispositivoToken ?? data.token;
    if (!token) throw new Error("El backend no devolvió el token del dispositivo.");
    return { id: String(data.id), token };
  }

  async desvincularDispositivo(id: string): Promise<void> {
    await this.http.delete(`/dispositivos/${id}`);
  }
}
