import type { AxiosInstance } from "axios";
import type { DatosPlan, Plan, PlanesRepositorio } from "../dominio";
import { aDatosPlanDto, aPlan, type PlanDto } from "./planDto";

export class PlanesRepositorioHttp implements PlanesRepositorio {
  constructor(private readonly http: AxiosInstance) {}

  async listar(): Promise<Plan[]> {
    const { data } = await this.http.get<PlanDto[]>("/planes");
    return data.map(aPlan);
  }

  async crear(datos: DatosPlan): Promise<Plan> {
    const { data } = await this.http.post<PlanDto>("/planes", aDatosPlanDto(datos));
    return aPlan(data);
  }

  async actualizar(id: string, datos: DatosPlan): Promise<Plan> {
    const { data } = await this.http.put<PlanDto>(`/planes/${id}`, aDatosPlanDto(datos));
    return aPlan(data);
  }

  async cambiarDisponibilidad(id: string, activo: boolean): Promise<Plan> {
    const { data } = await this.http.patch<PlanDto>(`/planes/${id}/estado`, { activo });
    return aPlan(data);
  }
}
