import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import React, { createContext, useCallback, useContext, useEffect, useMemo } from "react";
import { casosDeUsoSesion, conectarSesionConHttp } from "../dependencias";
import type { Credenciales, Usuario } from "../dominio";

const CLAVE_SESION = ["sesion"] as const;

type EstadoSesion = "cargando" | "autenticado" | "anonimo" | "error";

type SesionCtx = {
  usuario: Usuario | null;
  estado: EstadoSesion;
  error: unknown;
  reintentar: () => void;
  iniciarSesion: (c: Credenciales) => Promise<Usuario>;
  iniciando: boolean;
  errorInicio: unknown;
  cerrarSesion: () => Promise<void>;
};

const Ctx = createContext<SesionCtx | null>(null);

export function ProveedorSesion({ children }: { children: React.ReactNode }) {
  const qc = useQueryClient();

  const terminarSesionLocal = useCallback(() => {
    // Borra datos del usuario anterior antes de marcar la sesión como anónima.
    qc.removeQueries({ predicate: (q) => q.queryKey[0] !== CLAVE_SESION[0] });
    qc.setQueryData(CLAVE_SESION, null);
    // Fuerza que React sepa que la sesión cambió
    qc.invalidateQueries({ queryKey: CLAVE_SESION });
  }, [qc]);

  useEffect(() => {
    conectarSesionConHttp(() => {
      casosDeUsoSesion.expirarSesion();
      terminarSesionLocal();
    });
  }, [terminarSesionLocal]);

  // Se refresca cada cierto tiempo: el acceso del negocio cambia si vence o se renueva la suscripción.
  const sesion = useQuery({
    queryKey: CLAVE_SESION,
    queryFn: () => casosDeUsoSesion.restaurarSesion(),
    staleTime: 60_000,
    refetchInterval: 5 * 60_000,
    retry: false,
  });

  const login = useMutation({
    mutationFn: (c: Credenciales) => casosDeUsoSesion.iniciarSesion(c),
    onSuccess: (usuario) => qc.setQueryData(CLAVE_SESION, usuario),
  });
  const { mutateAsync: iniciarSesion } = login;

  const cerrarSesion = useCallback(async () => {
    await casosDeUsoSesion.cerrarSesion().catch(() => undefined);
    terminarSesionLocal();
  }, [terminarSesionLocal]);

  const { refetch } = sesion;
  const usuario = sesion.data ?? null;
  // Un fallo al refrescar no expulsa a quien ya tenía sesión.
  const estado: EstadoSesion = sesion.isPending ? "cargando" : usuario ? "autenticado" : sesion.isError ? "error" : "anonimo";

  const value = useMemo<SesionCtx>(
    () => ({
      usuario,
      estado,
      error: sesion.error,
      reintentar: () => void refetch(),
      iniciarSesion,
      iniciando: login.isPending,
      errorInicio: login.error,
      cerrarSesion,
    }),
    [usuario, estado, sesion.error, refetch, iniciarSesion, login.isPending, login.error, cerrarSesion],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSesion() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useSesion debe usarse dentro de <ProveedorSesion>");
  return ctx;
}

/** Para pantallas protegidas: el router garantiza que hay usuario. */
export function useUsuario(): Usuario {
  const { usuario } = useSesion();
  if (!usuario) throw new Error("useUsuario requiere una sesión activa");
  return usuario;
}
