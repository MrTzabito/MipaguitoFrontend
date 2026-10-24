import type { AxiosInstance } from "axios";
import type { CambiosConfiguracion, ConfiguracionPlataforma, ConfiguracionRepositorio, DiasAviso } from "../dominio/configuracion";

type ConfiguracionDto = {
  soporte: { correo: string; whatsapp: string };
  dias_aviso_vencimiento?: DiasAviso;
  diasAvisoVencimiento?: DiasAviso;
  dias_gracia?: 0;
  diasGracia?: 0;
  avisos?: { por_vencer?: boolean; vencida?: boolean; titular_nuevo?: boolean; porVencer?: boolean; titularNuevo?: boolean };
  administradores?: { nombre: string; email: string; cargo: string }[];
};

const aConfiguracion = (dto: ConfiguracionDto): ConfiguracionPlataforma => ({
  soporte: dto.soporte,
  diasAvisoVencimiento: dto.diasAvisoVencimiento ?? dto.dias_aviso_vencimiento ?? 5,
  diasGracia: dto.diasGracia ?? dto.dias_gracia ?? 0,
  avisos: {
    porVencer: dto.avisos?.porVencer ?? dto.avisos?.por_vencer ?? false,
    vencida: dto.avisos?.vencida ?? false,
    titularNuevo: dto.avisos?.titularNuevo ?? dto.avisos?.titular_nuevo ?? false,
  },
  administradores: dto.administradores ?? [],
});

const aCambiosDto = (c: CambiosConfiguracion) => ({
  ...(c.soporte && { soporte: c.soporte }),
  ...(c.diasAvisoVencimiento && { diasAvisoVencimiento: c.diasAvisoVencimiento }),
  ...(c.avisos && { avisos: { porVencer: c.avisos.porVencer, vencida: c.avisos.vencida, titularNuevo: c.avisos.titularNuevo } }),
});

export class ConfiguracionRepositorioHttp implements ConfiguracionRepositorio {
  constructor(private readonly http: AxiosInstance) {}

  async obtener(): Promise<ConfiguracionPlataforma> {
    const { data } = await this.http.get<ConfiguracionDto>("/configuracion");
    return aConfiguracion(data);
  }

  async guardar(cambios: CambiosConfiguracion): Promise<ConfiguracionPlataforma> {
    const { data } = await this.http.patch<ConfiguracionDto>("/configuracion", aCambiosDto(cambios));
    return aConfiguracion(data);
  }
}
