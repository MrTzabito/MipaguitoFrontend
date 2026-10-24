import { useId, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";
import { useUsuario } from "@/modulos/autenticacion";
import {
  pagosDelDia, ListaPagos, EsqueletoListaPagos, resumirPagos, totalesPorDia, totalesPorHora, usePagos, usePagosDeHoy, usePagosEnVivo, variacionPorcentual,
} from "@/modulos/pagos";
import { diasRestantes, estadoDeSuscripcion, InsigniaEstadoSuscripcion, useMiSuscripcion } from "@/modulos/suscripciones";
import { ResumenEquipo } from "@/modulos/trabajadores";
import { GraficoArea, GraficoBarras, EstadoVacio, EstadoError, IndicadorEnVivo, EncabezadoPagina, TituloSeccion, TarjetaDato, EsqueletoDato } from "@/compartido/componentes";
import { rutas } from "@/compartido/constantes/rutas";
import { useAhora } from "@/compartido/hooks";
import { variantesBoton, Tarjeta, Icono, Segmentado, Esqueleto, Boton, Campo, Entrada, Modal } from "@/compartido/ui";
import { formatFecha, formatHora, formatSoles, formatSolesEntero, plural, primerNombre, sumarDias } from "@/compartido/utilidades";

const saludo = (hora: number) => (hora < 12 ? "Buenos días" : hora < 19 ? "Buenas tardes" : "Buenas noches");

export function PaginaInicioTitular() {
  const usuario = useUsuario();
  const ahora = useAhora();
  const { actualizadoEl } = usePagosEnVivo();
  const [descargar, setDescargar] = useState(false);

  return (
    <div className="flex flex-col gap-5">
      <EncabezadoPagina
        title={`${saludo(ahora.getHours())}, ${primerNombre(usuario.nombre)}`}
        subtitle={`${usuario.negocio?.nombre ?? ""} · ${formatFecha(ahora)}`}
        actions={<div className="flex items-center gap-2">{actualizadoEl && <span className="max-lg:hidden"><IndicadorEnVivo at={actualizadoEl} now={ahora} /></span>}<Boton variant="outline" size="sm" icon="download" onClick={() => setDescargar(true)}>Descargar pagos</Boton></div>}
      />
      <AvisoVencimiento ahora={ahora} />
      <DialogoDescargarPagos open={descargar} onClose={() => setDescargar(false)} ahora={ahora} />
      <Indicadores ahora={ahora} />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex flex-col gap-5 min-w-0">
          <GraficoVentas ahora={ahora} />
          <ActividadReciente ahora={ahora} />
        </div>
        <div className="flex flex-col gap-5">
          <ResumenEquipo />
          <ResumenSuscripcion />
        </div>
      </div>
    </div>
  );
}

const fechaInput = (fecha: Date) => `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}-${String(fecha.getDate()).padStart(2, "0")}`;

function DialogoDescargarPagos({ open, onClose, ahora }: { open: boolean; onClose: () => void; ahora: Date }) {
  const tituloId = useId();
  const [desde, setDesde] = useState(() => fechaInput(sumarDias(new Date(), -6)));
  const [hasta, setHasta] = useState(() => fechaInput(new Date()));
  const pagos = usePagos({ periodo: "todo" }, { enabled: open });
  const rangoInvalido = desde > hasta;
  const lista = useMemo(() => {
    const inicio = new Date(`${desde}T00:00:00`);
    const fin = new Date(`${hasta}T23:59:59.999`);
    return (pagos.data ?? []).filter((p) => p.fecha >= inicio && p.fecha <= fin);
  }, [pagos.data, desde, hasta]);
  const descargarCsv = () => {
    const escapar = (valor: string | number) => `"${String(valor).replaceAll('"', '""')}"`;
    const filas = lista.map((p) => [formatFecha(p.fecha), formatHora(p.fecha), p.pagador, p.codigoSeguridad, p.monto.toFixed(2), p.validacion ? "Validado" : "Pendiente"].map(escapar).join(","));
    const archivo = new Blob([`\uFEFFFecha,Hora,Pagador,Código,Monto (S/),Estado\n${filas.join("\n")}`], { type: "text/csv;charset=utf-8" });
    const enlace = document.createElement("a");
    enlace.href = URL.createObjectURL(archivo);
    enlace.download = `pagos-${desde}-a-${hasta}.csv`;
    enlace.click();
    URL.revokeObjectURL(enlace.href);
    onClose();
  };
  return <Modal open={open} onClose={onClose} labelledBy={tituloId}><div className="p-6 flex flex-col gap-4"><div><h2 id={tituloId} className="font-display font-bold text-xl text-ink">Descargar pagos</h2><p className="text-sm text-muted">Elige el rango de fechas para descargar un archivo CSV.</p></div><div className="grid gap-3 sm:grid-cols-2"><Campo label="Desde" htmlFor="dp-desde"><Entrada id="dp-desde" type="date" value={desde} max={hasta} onChange={(e) => setDesde(e.target.value)} /></Campo><Campo label="Hasta" htmlFor="dp-hasta"><Entrada id="dp-hasta" type="date" value={hasta} min={desde} max={fechaInput(ahora)} onChange={(e) => setHasta(e.target.value)} /></Campo></div>{rangoInvalido && <p className="text-sm text-danger">La fecha inicial no puede ser posterior a la final.</p>}{pagos.isPending ? <p className="text-sm text-muted">Preparando pagos…</p> : <p className="text-sm text-muted">Se descargarán {plural(lista.length, "pago")} del {desde} al {hasta}.</p>}<div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3"><Boton variant="ghost" onClick={onClose}>Cancelar</Boton><Boton icon="download" onClick={descargarCsv} disabled={rangoInvalido || pagos.isPending}>Descargar CSV</Boton></div></div></Modal>;
}

function AvisoVencimiento({ ahora }: { ahora: Date }) {
  const { resumen } = useMiSuscripcion();
  if (!resumen?.ultima || estadoDeSuscripcion(resumen.ultima, ahora) !== "por_vencer") return null;
  return (
    <div className="flex flex-wrap items-center gap-3 p-4 rounded-lg bg-warning-bg text-warning">
      <Icono name="calendar" />
      <p className="flex-1 min-w-[200px] text-sm font-semibold">
        Tu suscripción vence el {formatFecha(resumen.ultima.fin)}. Pide tu renovación para que tu equipo no pierda el acceso.
      </p>
      <Link to={rutas.titular.suscripcion} className={variantesBoton({ size: "sm", variant: "outline", className: "!text-warning !border-warning" })}>Ver suscripción</Link>
    </div>
  );
}

function Indicadores({ ahora }: { ahora: Date }) {
  const semana = usePagos({ periodo: "semana" });
  const datos = useMemo(() => {
    if (!semana.data) return null;
    const hoy = resumirPagos(pagosDelDia(semana.data, ahora));
    const ayer = resumirPagos(pagosDelDia(semana.data, sumarDias(ahora, -1))).total;
    return { hoy, ayer, variacion: variacionPorcentual(hoy.total, ayer) };
  }, [semana.data, ahora]);

  if (!datos) {
    return (
      <div className="grid gap-3 sm:gap-4 grid-cols-2 xl:grid-cols-4">
        <EsqueletoDato className="col-span-2 xl:col-span-1" /><EsqueletoDato /><EsqueletoDato /><EsqueletoDato />
      </div>
    );
  }
  const { hoy, ayer, variacion } = datos;
  return (
    <div className="grid gap-3 sm:gap-4 grid-cols-2 xl:grid-cols-4">
      <TarjetaDato brand className="col-span-2 xl:col-span-1" label="Recibido hoy" value={formatSoles(hoy.total)} foot={plural(hoy.cantidad, "pago")} />
      <TarjetaDato label="Frente a ayer" icon="trending-up" value={`${variacion >= 0 ? "+" : ""}${variacion}%`} foot={`Ayer: ${formatSoles(ayer)}`} />
      <TarjetaDato label="Ticket promedio" icon="receipt" value={formatSoles(hoy.ticketPromedio)} foot="Por pago recibido" />
      <TarjetaDato className="col-span-2 xl:col-span-1" label="Sin validar" icon="clock" value={String(hoy.pendientes)} foot={hoy.pendientes ? "Ningún trabajador los validó aún" : "Todo validado"} />
    </div>
  );
}

function GraficoVentas({ ahora }: { ahora: Date }) {
  const [vista, setVista] = useState<"hora" | "semana">("hora");
  const semana = usePagos({ periodo: "semana" });
  const porHora = useMemo(() => totalesPorHora(pagosDelDia(semana.data ?? [], ahora)), [semana.data, ahora]);
  const porDia = useMemo(() => totalesPorDia(semana.data ?? [], ahora), [semana.data, ahora]);

  return (
    <Tarjeta className="p-5 flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-bold text-lg text-ink">{vista === "hora" ? "Pagos recibidos por hora" : "Últimos 7 días"}</h2>
          <p className="text-sm text-muted">{vista === "hora" ? "Hoy, en soles" : "Total recibido por día, en soles"}</p>
        </div>
        <Segmentado value={vista} onChange={setVista} options={[{ value: "hora", label: "Hoy" }, { value: "semana", label: "7 días" }]} />
      </div>
      {semana.isPending ? (
        <Esqueleto className="h-[200px]" />
      ) : vista === "hora" ? (
        <GraficoBarras data={porHora} format={formatSolesEntero} highlightLast label="Pagos recibidos por hora hoy" />
      ) : (
        <GraficoArea data={porDia} format={formatSolesEntero} label="Total recibido en los últimos 7 días" />
      )}
    </Tarjeta>
  );
}

function ActividadReciente({ ahora }: { ahora: Date }) {
  const navigate = useNavigate();
  const hoy = usePagosDeHoy();
  const { nuevos } = usePagosEnVivo();
  return (
    <div className="flex flex-col gap-3">
      <TituloSeccion right={<Link to={rutas.pagos("titular")} className={variantesBoton({ variant: "ghost", size: "sm" })}>Ver todos<Icono name="chevron-right" /></Link>}>
        Actividad reciente
      </TituloSeccion>
      {hoy.isError ? (
        <EstadoError error={hoy.error} onRetry={() => void hoy.refetch()} />
      ) : hoy.isPending ? (
        <EsqueletoListaPagos />
      ) : hoy.data.length === 0 ? (
        <Tarjeta><EstadoVacio animo="hola" title="Aún no hay pagos hoy" text="Cuando un cliente te yapee, su pago aparece aquí al toque." /></Tarjeta>
      ) : (
        <ListaPagos pagos={hoy.data.slice(0, 6)} ahora={ahora} nuevos={nuevos} mostrarCodigo={false} onOpen={(p) => void navigate(rutas.detallePago("titular", p.id))} />
      )}
    </div>
  );
}

function ResumenSuscripcion() {
  const { resumen, ahora, isPending } = useMiSuscripcion();
  if (isPending) return <Esqueleto className="h-[150px] !rounded-lg" />;
  const ultima = resumen?.ultima;
  return (
    <Tarjeta className="p-5 flex flex-col gap-2">
      <span className="label-caps">Suscripción</span>
      {ultima ? (
        <>
          <div className="flex items-center justify-between gap-3">
            <span className="font-display font-bold text-lg text-ink">Plan {ultima.plan.nombre}</span>
            <InsigniaEstadoSuscripcion ultima={ultima} ahora={ahora} detallado={false} />
          </div>
          <p className="text-sm text-muted">Vence el {formatFecha(ultima.fin)} · faltan {plural(diasRestantes(ultima, ahora), "día")}</p>
        </>
      ) : (
        <p className="text-sm text-muted">Aún no tienes un plan asignado.</p>
      )}
      <Link to={rutas.titular.suscripcion} className={variantesBoton({ variant: "ghost", size: "sm", className: "self-start -ml-3" })}>Ver detalle<Icono name="chevron-right" /></Link>
    </Tarjeta>
  );
}
