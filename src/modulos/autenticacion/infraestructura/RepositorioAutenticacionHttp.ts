import type { AxiosInstance } from "axios";
import type { RepositorioAutenticacion, Credenciales, Sesion, Usuario } from "../dominio";
import { aUsuario, type RespuestaInicioSesionDto, type UsuarioDto } from "./usuarioDto";

export class RepositorioAutenticacionHttp implements RepositorioAutenticacion {
  constructor(private readonly http: AxiosInstance) {}

  async iniciarSesion({ usuario, contrasena }: Credenciales): Promise<Sesion> {
    const { data } = await this.http.post<RespuestaInicioSesionDto>("/auth/login", { usuario, contrasena });
    const token = data.accessToken ?? data.access_token;
    if (!token) throw new Error("La respuesta de inicio de sesión no incluyó un token.");
    return { token, usuario: aUsuario(data.usuario) };
  }

  async obtenerUsuarioActual(): Promise<Usuario> {
    const { data } = await this.http.get<UsuarioDto>("/auth/me");
    return aUsuario(data);
  }

  async cerrarSesion(): Promise<void> {
    await this.http.post("/auth/logout");
  }

  async cambiarContrasena(actual: string, nueva: string): Promise<void> {
    await this.http.post("/auth/cambiar-contrasena", { actual, nueva });
  }

  async refrescarSesion(): Promise<Sesion> {
    const { data } = await this.http.post<RespuestaInicioSesionDto>("/auth/refresh");
    const token = data.accessToken ?? data.access_token;
    if (!token) throw new Error("La respuesta de renovación no incluyó un token.");
    return { token, usuario: aUsuario(data.usuario) };
  }

  async solicitarCodigoRecuperacion(identificador: string) {
    const { data } = await this.http.post<{ destino: string }>("/auth/recuperacion/solicitar", { identificador });
    return data;
  }

  async verificarCodigoRecuperacion(identificador: string, codigo: string) {
    const { data } = await this.http.post<{ tokenRecuperacion?: string; token_recuperacion?: string }>("/auth/recuperacion/verificar", { identificador, codigo });
    const tokenRecuperacion = data.tokenRecuperacion ?? data.token_recuperacion;
    if (!tokenRecuperacion) throw new Error("La respuesta no incluyó el token de recuperación.");
    return { tokenRecuperacion };
  }

  async restablecerContrasena(tokenRecuperacion: string, nueva: string): Promise<void> {
    await this.http.post("/auth/recuperacion/restablecer", { tokenRecuperacion, nueva });
  }
}
