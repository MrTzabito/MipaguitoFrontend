import type { AxiosInstance } from "axios";
import type { SolicitudRenovacion, Suscripcion, SuscripcionDeNegocio, SuscripcionesRepositorio } from "../dominio";
import { aSuscripcion, aSuscripcionDeNegocio, type SuscripcionDeNegocioDto, type SuscripcionDto } from "./suscripcionDto";

export class SuscripcionesRepositorioHttp implements SuscripcionesRepositorio {
  constructor(private readonly http: AxiosInstance) {}

  async listarMias(): Promise<Suscripcion[]> {
    const { data } = await this.http.get<SuscripcionDto[]>("/suscripciones/mias");
    return data.map(aSuscripcion);
  }

  async listarPorNegocio(negocioId: string): Promise<Suscripcion[]> {
    const { data } = await this.http.get<SuscripcionDto[]>("/suscripciones", { params: { negocioId } });
    return data.map(aSuscripcion);
  }

  async listarPorNegocios(): Promise<SuscripcionDeNegocio[]> {
    const { data } = await this.http.get<SuscripcionDeNegocioDto[]>("/suscripciones/por-negocio");
    return data.map(aSuscripcionDeNegocio);
  }

  async renovar({ negocioId, planId }: SolicitudRenovacion): Promise<Suscripcion> {
    const { data } = await this.http.post<SuscripcionDto>("/suscripciones", { negocioId, planId });
    return aSuscripcion(data);
  }
}
