import type { AxiosInstance } from "axios";
import type { FiltrosPagos, Pago, PagosRepositorio } from "../dominio";
import { aFiltrosPagosDto, aPago, type PagoDto } from "./pagoDto";

export class PagosRepositorioHttp implements PagosRepositorio {
  constructor(private readonly http: AxiosInstance) {}

  async listar(filtros: FiltrosPagos): Promise<Pago[]> {
    const { data } = await this.http.get<PagoDto[]>("/pagos", { params: aFiltrosPagosDto(filtros) });
    return data.map(aPago);
  }

  async obtener(id: string): Promise<Pago> {
    const { data } = await this.http.get<PagoDto>(`/pagos/${id}`);
    return aPago(data);
  }
}
