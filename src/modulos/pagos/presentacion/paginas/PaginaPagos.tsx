import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { EstadoVacio, EstadoError, FiltrosChip, EncabezadoPagina, BarraBusqueda } from "@/compartido/componentes";
import { rutas } from "@/compartido/constantes/rutas";
import { useAhora, useDiferido } from "@/compartido/hooks";
import { Boton, Tarjeta, type Opcion } from "@/compartido/ui";
import { formatSoles, plural } from "@/compartido/utilidades";
import { resumirPagos, type EstadoPago, type Pago, type Periodo } from "../../dominio";
import { PagosAgrupados } from "../componentes/PagosAgrupados";
import { PagosTabla } from "../componentes/PagosTabla";
import { EsqueletoListaPagos } from "../componentes/TarjetaPago";
import { usePagos } from "../hooks/usePagos";
import { usePagosEnVivo } from "../ProveedorPagosEnVivo";

type FiltroEstado = "todos" | EstadoPago;

const PERIODOS: Opcion<Periodo>[] = [
  { value: "hoy", label: "Hoy" },
  { value: "ayer", label: "Ayer" },
  { value: "semana", label: "Últimos 7 días" },
  { value: "todo", label: "Todo" },
];
const ESTADOS: Opcion<FiltroEstado>[] = [
  { value: "todos", label: "Todos los estados" },
  { value: "pendiente", label: "Pendientes" },
  { value: "validado", label: "Validados" },
];

/** Pagos del negocio: solo los ve el titular (el trabajador no ve las ventas). */
export function PaginaPagos() {
  const navigate = useNavigate();
  const ahora = useAhora();
  const { nuevos } = usePagosEnVivo();
  const [busqueda, setBusqueda] = useState("");
  const [periodo, setPeriodo] = useState<Periodo>("hoy");
  const [estado, setEstado] = useState<FiltroEstado>("todos");
  const termino = useDiferido(busqueda, 300);
  const pagos = usePagos({ periodo, estado: estado === "todos" ? undefined : estado, busqueda: termino });

  const lista = useMemo(() => pagos.data ?? [], [pagos.data]);
  const resumen = useMemo(() => resumirPagos(lista), [lista]);
  const hayFiltros = !!termino.trim() || estado !== "todos" || periodo !== "todo";
  const abrir = (p: Pago) => void navigate(rutas.detallePago("titular", p.id));
  const limpiar = () => {
    setBusqueda("");
    setEstado("todos");
    setPeriodo("todo");
  };

  return (
    <div className="flex flex-col gap-4">
      <EncabezadoPagina
        title="Mis pagos"
        subtitle={pagos.data ? `${plural(lista.length, "pago")} · ${formatSoles(resumen.total)} · ${resumen.pendientes} pendientes` : "Cargando…"}
      />
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="lg:w-[380px]"><BarraBusqueda value={busqueda} onChange={setBusqueda} id="buscar-pagos" /></div>
        <FiltrosChip value={periodo} onChange={setPeriodo} options={PERIODOS} label="Periodo" />
      </div>
      <FiltrosChip value={estado} onChange={setEstado} options={ESTADOS} label="Estado" />

      {pagos.isError ? (
        <EstadoError error={pagos.error} onRetry={() => void pagos.refetch()} />
      ) : pagos.isPending ? (
        <EsqueletoListaPagos filas={6} />
      ) : lista.length === 0 ? (
        <Tarjeta>
          {hayFiltros ? (
            <EstadoVacio
              icon="search"
              title="No encontramos pagos"
              text="Prueba con otro periodo, otro estado o el código de seguridad."
              action={<Boton variant="outline" size="sm" onClick={limpiar}>Ver todos</Boton>}
            />
          ) : (
            <EstadoVacio animo="hola" title="Aún no hay pagos" text="Cuando un cliente te yapee, su pago aparece aquí al toque." />
          )}
        </Tarjeta>
      ) : (
        <>
          <div className="lg:hidden"><PagosAgrupados pagos={lista} ahora={ahora} onOpen={abrir} nuevos={nuevos} mostrarCodigo={false} /></div>
          <div className="max-lg:hidden"><PagosTabla pagos={lista} onOpen={abrir} /></div>
        </>
      )}
    </div>
  );
}
