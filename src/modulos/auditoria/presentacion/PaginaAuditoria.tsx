import { useMemo, useState } from "react";
import { EstadoVacio, EstadoError, EncabezadoPagina, EsqueletoDato } from "@/compartido/componentes";
import { useAhora } from "@/compartido/hooks";
import { Tarjeta, Campo, Entrada, Selector } from "@/compartido/ui";
import { filtrarAuditoria, type FiltroAuditoria, type TipoAccion } from "../dominio/auditoria";
import { ItemAuditoria } from "./componentes";
import { useAuditoria } from "./useAuditoria";

const TIPOS: { value: TipoAccion | "todos"; label: string }[] = [
  { value: "todos", label: "Todas" },
  { value: "crear", label: "Crear" },
  { value: "editar", label: "Editar" },
  { value: "renovar", label: "Renovar" },
  { value: "activar", label: "Activar" },
  { value: "desactivar", label: "Desactivar" },
  { value: "acceso", label: "Accesos" },
];

export function PaginaAuditoria() {
  const ahora = useAhora();
  const auditoria = useAuditoria();
  const [filtro, setFiltro] = useState<FiltroAuditoria>({ tipo: "todos", texto: "" });
  const registros = useMemo(() => filtrarAuditoria(auditoria.data ?? [], filtro), [auditoria.data, filtro]);

  return (
    <div className="flex flex-col gap-4 max-w-[960px]">
      <EncabezadoPagina title="Auditoría" subtitle="Quién hizo qué en el panel administrativo" />
      <Tarjeta className="p-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px]">
        <Campo label="Buscar" htmlFor="aq">
          <Entrada id="aq" value={filtro.texto} onChange={(e) => setFiltro((f) => ({ ...f, texto: e.target.value }))} placeholder="Usuario, acción o negocio" />
        </Campo>
        <Campo label="Tipo de acción" htmlFor="at">
          <Selector id="at" value={filtro.tipo} onChange={(e) => setFiltro((f) => ({ ...f, tipo: e.target.value as FiltroAuditoria["tipo"] }))}>
            {TIPOS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </Selector>
        </Campo>
      </Tarjeta>
      {auditoria.isError ? (
        <EstadoError error={auditoria.error} onRetry={() => void auditoria.refetch()} />
      ) : auditoria.isPending ? (
        <EsqueletoDato className="h-[320px]" />
      ) : registros.length === 0 ? (
        <Tarjeta><EstadoVacio icon="history" title="Sin registros" text="Ninguna acción coincide con el filtro." /></Tarjeta>
      ) : (
        <Tarjeta className="divide-y divide-line overflow-hidden">
          {registros.map((r) => <ItemAuditoria key={r.id} registro={r} ahora={ahora} />)}
        </Tarjeta>
      )}
    </div>
  );
}
