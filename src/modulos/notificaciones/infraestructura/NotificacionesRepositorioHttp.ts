import type { AxiosInstance } from "axios";
import type { Notificacion, NotificacionesRepositorio, TipoNotificacion } from "../dominio/notificacion";

type NotificacionDto = { id: string; tipo: TipoNotificacion; titulo: string; texto: string; fecha: string; leida: boolean; pagoId?: string | null; pago_id?: string | null };

const aNotificacion = (dto: NotificacionDto): Notificacion => ({
  id: dto.id,
  tipo: dto.tipo,
  titulo: dto.titulo,
  texto: dto.texto,
  fecha: new Date(dto.fecha),
  leida: dto.leida,
  pagoId: dto.pagoId ?? dto.pago_id ?? undefined,
});

export class NotificacionesRepositorioHttp implements NotificacionesRepositorio {
  constructor(private readonly http: AxiosInstance) {}

  async listar(): Promise<Notificacion[]> {
    const { data } = await this.http.get<NotificacionDto[]>("/notificaciones");
    return data.map(aNotificacion);
  }

  async marcarLeida(id: string): Promise<void> {
    await this.http.patch(`/notificaciones/${id}/leida`);
  }

  async marcarTodasLeidas(): Promise<void> {
    await this.http.post("/notificaciones/leer-todas");
  }
}
