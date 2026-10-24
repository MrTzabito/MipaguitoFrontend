import { useEffect, useState } from "react";

export function useDiferido<T>(valor: T, esperaMs = 300) {
  const [diferido, setDiferido] = useState(valor);
  useEffect(() => {
    const t = setTimeout(() => setDiferido(valor), esperaMs);
    return () => clearTimeout(t);
  }, [valor, esperaMs]);
  return diferido;
}
