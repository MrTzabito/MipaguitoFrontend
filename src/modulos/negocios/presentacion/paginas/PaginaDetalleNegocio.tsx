import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import { diasRestantes, InsigniaEstadoSuscripcion, HistorialSuscripciones, DialogoRenovarSuscripcion, useSuscripcionesDeNegocio } from "@/modulos/suscripciones";
import { EstadoVacio, EstadoError, EncabezadoPagina, TituloSeccion, EsqueletoDato } from "@/compartido/componentes";
import { rutas } from "@/compartido/constantes/rutas";
import { useAhora, useVolver } from "@/compartido/hooks";
import { ErrorApi, mensajeDeError } from "@/compartido/lib/http";
import { Boton, Tarjeta, DialogoConfirmacion, Icono, useAviso } from "@/compartido/ui";
import { formatFecha, formatSoles, plural } from "@/compartido/utilidades";
import type { ResumenNegocio } from "../../dominio";
import { useCambiarEstadoNegocio, useNegocio } from "../hooks/useNegocios";

export function PaginaDetalleNegocio() {
  const { id = "" } = useParams();
  const volver = useVolver(rutas.admin.titulares);
  const negocio = useNegocio(id);

  if (negocio.isError) {
    const noExiste = negocio.error instanceof ErrorApi && negocio.error.codigo === "no_encontrado";
    return noExiste ? (
      <Tarjeta><EstadoVacio icon="alert" title="Titular no encontrado" text="Puede que se haya eliminado." action={<Boton onClick={volver}>Volver</Boton>} /></Tarjeta>
    ) : (
      <EstadoError error={negocio.error} onRetry={() => void negocio.refetch()} />
    );
  }
  if (negocio.isPending) return <EsqueletoDato className="h-[480px] max-w-[960px]" />;
  return <Detalle negocio={negocio.data} onVolver={volver} />;
}

function Detalle({ negocio: n, onVolver }: { negocio: ResumenNegocio; onVolver: () => void }) {
  const navigate = useNavigate();
  const toast = useAviso();
  const ahora = useAhora(60_000);
  const suscripciones = useSuscripcionesDeNegocio(n.id);
  const cambiarEstado = useCambiarEstadoNegocio();
  const [confirmar, setConfirmar] = useState(false);
  const [renovar, setRenovar] = useState(false);

  const aplicarEstado = (activo: boolean) =>
    cambiarEstado.mutate(
      { id: n.id, activo },
      {
        onSuccess: () =>
          toast({
            title: activo ? "Titular activado" : "Titular desactivado",
            meta: activo ? `${n.nombre} vuelve a tener acceso` : `${n.nombre} y sus trabajadores ya no tienen acceso`,
          }),
        onError: (e) => toast({ title: "No se pudo cambiar el estado", meta: mensajeDeError(e) }),
        onSettled: () => setConfirmar(false),
      },
    );

  return (
    <div className="flex flex-col gap-5 max-w-[960px]">
      <EncabezadoPagina
        title={n.nombre}
        subtitle={<span className="inline-flex flex-wrap items-center gap-2">{n.rubro} · {n.distrito} <InsigniaEstadoSuscripcion ultima={n.ultimaSuscripcion} ahora={ahora} suspendido={!n.activo} /></span>}
        onBack={onVolver}
        actions={
          <>
            <Boton variant="soft" size="sm" icon="pencil" onClick={() => void navigate(rutas.admin.editarTitular(n.id))}>Editar</Boton>
            <Boton variant="outline" size="sm" icon="refresh" onClick={() => setRenovar(true)} disabled={!n.activo}>Renovar</Boton>
            {n.activo ? (
              <Boton variant="danger" size="sm" icon="ban" onClick={() => setConfirmar(true)}>Desactivar</Boton>
            ) : (
              <Boton size="sm" icon="power" cargando={cambiarEstado.isPending} onClick={() => aplicarEstado(true)}>Activar</Boton>
            )}
          </>
        }
      />
      {!n.activo && (
        <p className="flex items-start gap-2 text-sm text-danger bg-danger-bg rounded-md p-3">
          <Icono name="ban" size={18} className="mt-0.5" />Este titular está desactivado: ni el titular ni sus trabajadores pueden ver pagos.
        </p>
      )}
      <div className="grid gap-5 lg:grid-cols-2">
        <Tarjeta className="p-5">
          <h2 className="font-display font-bold text-lg text-ink mb-2">Datos del titular</h2>
          <dl className="divide-y divide-line">
            {[["Titular", n.titular.nombre], ["RUC", n.ruc], ["Celular", n.titular.telefono], ["Correo", n.titular.email], ["Dirección", n.direccion || "—"], ["Cliente desde", n.creadoEl ? formatFecha(n.creadoEl) : "—"]].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3 py-2.5">
                <dt className="text-subtle text-[15px]">{k}</dt>
                <dd className="font-semibold text-ink text-[15px] text-right break-all">{v}</dd>
              </div>
            ))}
          </dl>
        </Tarjeta>
        <Tarjeta className="p-5 flex flex-col gap-3">
          <h2 className="font-display font-bold text-lg text-ink">Suscripción actual</h2>
          {n.ultimaSuscripcion && n.plan ? (
            <>
              <div className="flex items-baseline gap-2">
                <span className="font-display font-extrabold text-[32px] leading-9 text-brand">{diasRestantes(n.ultimaSuscripcion, ahora)}</span>
                <span className="text-sm text-muted">días restantes</span>
              </div>
              <dl className="grid grid-cols-2 gap-3">
                {[["Plan", n.plan.nombre], ["Precio", formatSoles(n.plan.precio)], ["Inicio", formatFecha(n.ultimaSuscripcion.inicio)], ["Vence", formatFecha(n.ultimaSuscripcion.fin)]].map(([k, v]) => (
                  <div key={k} className="p-3 rounded-[12px] bg-surface-soft"><dt className="text-xs text-subtle">{k}</dt><dd className="font-semibold text-ink mt-0.5">{v}</dd></div>
                ))}
              </dl>
            </>
          ) : (
            <p className="text-muted">Sin suscripción.</p>
          )}
        </Tarjeta>
      </div>
      <div className="flex flex-col gap-3">
        <TituloSeccion>Historial de suscripciones</TituloSeccion>
        {suscripciones.isError ? (
          <EstadoError error={suscripciones.error} onRetry={() => void suscripciones.refetch()} />
        ) : suscripciones.resumen ? (
          <HistorialSuscripciones historial={suscripciones.resumen.historial} ahora={ahora} mostrarRegistro />
        ) : (
          <EsqueletoDato className="h-[200px]" />
        )}
      </div>
      <DialogoConfirmacion
        open={confirmar}
        onClose={() => setConfirmar(false)}
        title={`¿Desactivar ${n.nombre}?`}
        text={`El titular y sus ${plural(n.trabajadoresActivos, "trabajador", "trabajadores")} pierden el acceso al toque. Puedes volver a activarlo cuando quieras.`}
        confirmLabel="Sí, desactivar"
        cargando={cambiarEstado.isPending}
        onConfirm={() => aplicarEstado(false)}
      />
      <DialogoRenovarSuscripcion
        negocio={renovar ? { id: n.id, nombre: n.nombre, titular: n.titular.nombre, planActualId: n.plan?.id, ultima: n.ultimaSuscripcion } : null}
        onClose={() => setRenovar(false)}
      />
    </div>
  );
}
