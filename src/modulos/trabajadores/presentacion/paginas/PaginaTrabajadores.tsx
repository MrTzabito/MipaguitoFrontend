import { useState } from "react";
import { EstadoError, EncabezadoPagina, EsqueletoDato } from "@/compartido/componentes";
import { useAhora } from "@/compartido/hooks";
import { mensajeDeError } from "@/compartido/lib/http";
import { Boton, Tarjeta, DialogoConfirmacion, Icono, useAviso } from "@/compartido/ui";
import { primerNombre } from "@/compartido/utilidades";
import { cupoLleno, LimiteDeTrabajadoresAlcanzado, trabajadoresActivos, type Equipo, type Trabajador } from "../../dominio";
import type { ValoresFormularioTrabajador } from "../formularios/esquemaTrabajador";
import { DialogoLimitePlan } from "../componentes/DialogoLimitePlan";
import { DialogoFormularioTrabajador } from "../componentes/DialogoFormularioTrabajador";
import { TarjetaTrabajador } from "../componentes/TarjetaTrabajador";
import { useActualizarTrabajador, useAgregarTrabajador, useCambiarContrasenaTrabajador, useCambiarEstadoTrabajador, useEquipo } from "../hooks/useEquipo";

export function PaginaTrabajadores() {
  const equipo = useEquipo();
  return (
    <div className="flex flex-col gap-4 max-w-[760px]">
      {equipo.isError ? (
        <>
          <EncabezadoPagina title="Trabajadores" />
          <EstadoError error={equipo.error} onRetry={() => void equipo.refetch()} />
        </>
      ) : equipo.isPending ? (
        <>
          <EncabezadoPagina title="Trabajadores" />
          <EsqueletoDato className="h-[280px]" />
        </>
      ) : (
        <GestionEquipo equipo={equipo.data} />
      )}
    </div>
  );
}

function GestionEquipo({ equipo }: { equipo: Equipo }) {
  const toast = useAviso();
  const ahora = useAhora();
  const agregar = useAgregarTrabajador();
  const actualizar = useActualizarTrabajador();
  const cambiarContrasena = useCambiarContrasenaTrabajador();
  const cambiarEstado = useCambiarEstadoTrabajador();
  const [editando, setEditando] = useState<Trabajador | "nuevo" | null>(null);
  const [porDesactivar, setPorDesactivar] = useState<Trabajador | null>(null);
  const [limite, setLimite] = useState<Equipo["cupo"] | null>(null);

  const activos = trabajadoresActivos(equipo);
  const lleno = cupoLleno(equipo);
  const guardar = editando === "nuevo" ? agregar : actualizar;

  const alFallar = (e: unknown) => {
    if (e instanceof LimiteDeTrabajadoresAlcanzado) setLimite(e.cupo);
    else toast({ title: "No se pudo guardar", meta: mensajeDeError(e) });
  };

  const aplicarEstado = (t: Trabajador, activo: boolean) =>
    cambiarEstado.mutate(
      { equipo, trabajador: t, activo },
      {
        onSuccess: () => toast(activo ? { title: `${primerNombre(t.nombre)} ya puede entrar`, meta: "Trabajador activado" } : { title: "Trabajador desactivado", meta: t.nombre }),
        onError: alFallar,
        onSettled: () => setPorDesactivar(null),
      },
    );

  const alCambiarEstado = (t: Trabajador, activo: boolean) => (activo ? aplicarEstado(t, true) : setPorDesactivar(t));

  const alGuardar = async (v: ValoresFormularioTrabajador) => {
    const datos = { nombre: v.nombre, telefono: v.telefono, usuario: v.usuario };
    const listo = (mensaje: { title: string; meta: string }) => {
      toast(mensaje);
      setEditando(null);
    };
    if (editando === "nuevo") {
      agregar.mutate({ equipo, datos: { ...datos, claveTemporal: v.claveTemporal } }, {
        onSuccess: (t) => listo({ title: "Trabajador agregado", meta: `${t.nombre} ya puede entrar con su usuario` }),
        onError: alFallar,
      });
    } else if (editando) {
      const trabajador = await actualizar.mutateAsync({ id: editando.id, datos });
      if (v.claveTemporal) await cambiarContrasena.mutateAsync({ id: editando.id, contrasena: v.claveTemporal });
      listo({ title: v.claveTemporal ? "Cambios y contraseña guardados" : "Cambios guardados", meta: trabajador.nombre });
    }
  };

  return (
    <>
      <EncabezadoPagina
        title="Trabajadores"
        subtitle={`${activos} de ${equipo.cupo.maximo} activos · Plan ${equipo.cupo.plan}`}
        actions={<Boton icon="plus" size="sm" onClick={() => (lleno ? setLimite(equipo.cupo) : setEditando("nuevo"))}>Agregar trabajador</Boton>}
      />
      <div className="h-2.5 rounded-full bg-line overflow-hidden" role="progressbar" aria-valuenow={activos} aria-valuemin={0} aria-valuemax={equipo.cupo.maximo} aria-label="Cupo de trabajadores usado">
        <span className="block h-full bg-brand rounded-full" style={{ width: `${Math.min(100, (activos / equipo.cupo.maximo) * 100)}%` }} />
      </div>
      {lleno && (
        <p className="flex items-start gap-2 text-sm text-warning bg-warning-bg rounded-md p-3">
          <Icono name="alert" size={18} className="mt-0.5" />
          Tu plan permite {equipo.cupo.maximo} trabajadores activos. Desactiva a alguien o pide un plan más grande.
        </p>
      )}
      <div className="flex flex-col gap-3">
        {equipo.trabajadores.map((t) => (
          <TarjetaTrabajador
            key={t.id}
            trabajador={t}
            ahora={ahora}
            ocupado={cambiarEstado.isPending && cambiarEstado.variables.trabajador.id === t.id}
            onCambiarEstado={(activo) => alCambiarEstado(t, activo)}
            onEditar={() => setEditando(t)}
          />
        ))}
      </div>
      <Tarjeta className="p-4 flex gap-3 items-start">
        <Icono name="shield" className="text-brand mt-0.5" />
        <p className="text-sm leading-relaxed text-ink-2">Tus trabajadores solo ven los pagos de tu negocio. No pueden cambiar tu plan, tus datos ni a otros trabajadores.</p>
      </Tarjeta>

      {editando && (
        <DialogoFormularioTrabajador
          key={editando === "nuevo" ? "nuevo" : editando.id}
          open
          trabajador={editando === "nuevo" ? null : editando}
          onClose={() => {
            guardar.reset();
            setEditando(null);
          }}
          onGuardar={(v) => void alGuardar(v)}
          guardando={guardar.isPending || cambiarContrasena.isPending}
          error={guardar.error instanceof LimiteDeTrabajadoresAlcanzado ? null : guardar.error ?? cambiarContrasena.error}
        />
      )}
      <DialogoConfirmacion
        open={!!porDesactivar}
        onClose={() => setPorDesactivar(null)}
        title={`¿Desactivar a ${porDesactivar ? primerNombre(porDesactivar.nombre) : ""}?`}
        text="Dejará de ver los pagos al toque. Puedes activarlo otra vez cuando quieras."
        confirmLabel="Sí, desactivar"
        cargando={cambiarEstado.isPending}
        onConfirm={() => porDesactivar && aplicarEstado(porDesactivar, false)}
      />
      <DialogoLimitePlan cupo={limite} onClose={() => setLimite(null)} />
    </>
  );
}
