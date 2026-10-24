import type { AxiosInstance } from "axios";
import type { AuditoriaRepositorio, RegistroAuditoria, TipoAccion } from "../dominio/auditoria";

type RegistroAuditoriaDto = { id: string; usuario: string; accion: string; detalle: string; fecha: string; tipo: TipoAccion };

export class AuditoriaRepositorioHttp implements AuditoriaRepositorio {
  constructor(private readonly http: AxiosInstance) {}

  async listar(limite?: number): Promise<RegistroAuditoria[]> {
    const { data } = await this.http.get<RegistroAuditoriaDto[]>("/auditoria", { params: { limite } });
    return data.map((dto) => ({ ...dto, fecha: new Date(dto.fecha) }));
  }
}
