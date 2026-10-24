export const DIAS_AVISO_PERMITIDOS = [3, 5, 7] as const;
export type DiasAviso = (typeof DIAS_AVISO_PERMITIDOS)[number];

export type AvisosAdministrador = { porVencer: boolean; vencida: boolean; titularNuevo: boolean };

export type Administrador = { nombre: string; email: string; cargo: string };

export type ConfiguracionPlataforma = {
  soporte: { correo: string; whatsapp: string };
  diasAvisoVencimiento: DiasAviso;
  /** Regla de negocio: el acceso se corta al vencer. Se muestra, no se edita. */
  diasGracia: 0;
  avisos: AvisosAdministrador;
  administradores: Administrador[];
};

export type CambiosConfiguracion = Partial<Pick<ConfiguracionPlataforma, "soporte" | "diasAvisoVencimiento" | "avisos">>;

export interface ConfiguracionRepositorio {
  obtener(): Promise<ConfiguracionPlataforma>;
  guardar(cambios: CambiosConfiguracion): Promise<ConfiguracionPlataforma>;
}
