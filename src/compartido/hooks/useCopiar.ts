import { useCallback, useEffect, useRef, useState } from "react";

/** Copia texto al portapapeles y marca `copiado` durante un momento. */
export function useCopiar(duracionMs = 1400) {
  const [copiado, setCopiado] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copiar = useCallback(
    async (texto: string) => {
      try {
        await navigator.clipboard.writeText(texto);
      } catch {
        /* algunos navegadores bloquean el portapapeles; igual damos feedback */
      }
      setCopiado(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopiado(false), duracionMs);
    },
    [duracionMs],
  );

  return [copiado, copiar] as const;
}
