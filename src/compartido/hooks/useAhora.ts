import { useEffect, useState } from "react";

/** Fecha actual que se refresca cada `intervaloMs` (para tiempos relativos como "hace 2 min"). */
export function useAhora(intervaloMs = 15_000) {
  const [ahora, setAhora] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setAhora(new Date()), intervaloMs);
    return () => clearInterval(t);
  }, [intervaloMs]);
  return ahora;
}
