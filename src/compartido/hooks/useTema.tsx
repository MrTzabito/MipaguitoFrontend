import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type Tema = "sistema" | "claro" | "oscuro";

const CLAVE = "mp.tema";
const TEMAS: readonly Tema[] = ["sistema", "claro", "oscuro"];

function leerTema(): Tema {
  try {
    const v = localStorage.getItem(CLAVE);
    return TEMAS.includes(v as Tema) ? (v as Tema) : "sistema";
  } catch {
    return "sistema";
  }
}

type TemaCtx = { tema: Tema; setTema: (t: Tema) => void };
const Ctx = createContext<TemaCtx | null>(null);

export function ProveedorTema({ children }: { children: React.ReactNode }) {
  const [tema, setTemaState] = useState<Tema>(leerTema);

  useEffect(() => {
    const el = document.documentElement;
    if (tema === "sistema") el.removeAttribute("data-theme");
    else el.setAttribute("data-theme", tema === "oscuro" ? "dark" : "light");
  }, [tema]);

  const setTema = useCallback((t: Tema) => {
    setTemaState(t);
    try {
      localStorage.setItem(CLAVE, t);
    } catch {
      /* sin almacenamiento: el tema vale solo para esta visita */
    }
  }, []);

  const value = useMemo(() => ({ tema, setTema }), [tema, setTema]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useTema() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useTema debe usarse dentro de <ProveedorTema>");
  return ctx;
}

export const OPCIONES_TEMA = [
  { value: "sistema", label: "Sistema" },
  { value: "claro", label: "Claro" },
  { value: "oscuro", label: "Oscuro" },
] satisfies { value: Tema; label: string }[];
