import { useCallback } from "react";
import { useNavigate } from "react-router";

/** Vuelve a la pantalla anterior; si se entró directo por URL, va a `respaldo`. */
export function useVolver(respaldo: string) {
  const navigate = useNavigate();
  return useCallback(() => {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
    if (idx > 0) void navigate(-1);
    else void navigate(respaldo, { replace: true });
  }, [navigate, respaldo]);
}
