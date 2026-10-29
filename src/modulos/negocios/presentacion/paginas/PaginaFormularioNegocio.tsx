import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useNavigate, useParams } from "react-router";
import { describirCupo, planesDisponibles, usePlanes } from "@/modulos/planes";
import { EstadoError, EncabezadoPagina, EsqueletoDato } from "@/compartido/componentes";
import { DISTRITOS } from "@/compartido/constantes/distritos";
import { RUBROS } from "@/compartido/constantes/rubros";
import { rutas } from "@/compartido/constantes/rutas";
import { useVolver } from "@/compartido/hooks";
import { cn } from "@/compartido/lib/cn";
import { mensajeDeError } from "@/compartido/lib/http";
import { Boton, Tarjeta, Campo, ErrorFormulario, Entrada, Selector, useAviso } from "@/compartido/ui";
import { formatSoles, soloDigitos } from "@/compartido/utilidades";
import { CampoContrasena } from "@/modulos/autenticacion";
import { LONGITUD_MINIMA_CONTRASENA } from "@/modulos/autenticacion/dominio";
import type { ResumenNegocio } from "../../dominio";
import { aDatosNegocio, esquemaFormularioNegocio, valoresNegocio, type ValoresFormularioNegocio } from "../formularios/esquemaNegocio";
import { useActualizarNegocio, useCambiarContrasenaTitular, useNegocio, useRegistrarNegocio } from "../hooks/useNegocios";

/** Alta (`/titulares/nuevo`) y edición (`/titulares/:id/editar`) de un negocio. */
export function PaginaFormularioNegocio() {
  const { id } = useParams();
  const negocio = useNegocio(id ?? "");
  if (!id) return <FormularioNegocio />;
  if (negocio.isError) return <EstadoError error={negocio.error} onRetry={() => void negocio.refetch()} />;
  if (negocio.isPending) return <EsqueletoDato className="h-[480px] max-w-[820px]" />;
  return <FormularioNegocio negocio={negocio.data} />;
}

function FormularioNegocio({ negocio }: { negocio?: ResumenNegocio }) {
  const navigate = useNavigate();
  const toast = useAviso();
  const volver = useVolver(negocio ? rutas.admin.titular(negocio.id) : rutas.admin.titulares);
  const registrar = useRegistrarNegocio();
  const cambiarContrasena = useCambiarContrasenaTitular();
  const actualizar = useActualizarNegocio();
  const guardar = negocio ? actualizar : registrar;
  const planes = usePlanes();
  const disponibles = planesDisponibles(planes.data ?? []);
  const esNuevo = !negocio;
  const [titularCreado, setTitularCreado] = useState<ResumenNegocio | null>(null);

  const schema = useMemo(
    () => esquemaFormularioNegocio
      .refine((v) => !esNuevo || v.planId, { message: "Elige el primer plan del negocio.", path: ["planId"] })
      .refine((v) => (esNuevo ? v.contrasenaTitular.length >= LONGITUD_MINIMA_CONTRASENA : !v.contrasenaTitular || v.contrasenaTitular.length >= LONGITUD_MINIMA_CONTRASENA), { message: `La contraseña necesita al menos ${LONGITUD_MINIMA_CONTRASENA} caracteres.`, path: ["contrasenaTitular"] }),
    [esNuevo],
  );
  const { register, handleSubmit, control, setValue, formState: { errors, isSubmitted } } = useForm<ValoresFormularioNegocio>({
    resolver: zodResolver(schema),
    defaultValues: valoresNegocio(negocio),
  });
  const planElegido = useWatch({ control, name: "planId" });

  const enviar = handleSubmit(async (v) => {
    const datos = aDatosNegocio(v);
    if (negocio) {
      await actualizar.mutateAsync({ id: negocio.id, datos });
      if (v.contrasenaTitular) await cambiarContrasena.mutateAsync({ id: negocio.id, nuevaContrasena: v.contrasenaTitular });
      toast({ title: v.contrasenaTitular ? "Cambios y contraseña guardados" : "Cambios guardados", meta: datos.nombre });
      volver();
    } else {
      const creado = titularCreado ?? await registrar.mutateAsync({ ...datos, planId: v.planId });
      setTitularCreado(creado);
      await cambiarContrasena.mutateAsync({ id: creado.id, nuevaContrasena: v.contrasenaTitular });
      toast({ title: "Titular registrado", meta: `${creado.nombre} · Plan ${creado.plan?.nombre ?? ""}` });
      void navigate(rutas.admin.titular(creado.id), { replace: true });
    }
  });

  const hayErrores = isSubmitted && Object.keys(errors).length > 0;

  return (
    <form onSubmit={enviar} noValidate className="flex flex-col gap-5 max-w-[820px]">
      <EncabezadoPagina title={esNuevo ? "Nuevo titular" : "Editar titular"} subtitle={negocio?.nombre ?? "Registra un negocio y asígnale su primer plan"} onBack={volver} />
      {hayErrores && <ErrorFormulario>Revisa los campos marcados en rojo.</ErrorFormulario>}
      <Tarjeta className="p-5 grid gap-4 sm:grid-cols-2">
        <h2 className="sm:col-span-2 font-display font-bold text-lg text-ink">Negocio</h2>
        <Campo label="Nombre del negocio" htmlFor="tf-n" error={errors.nombre?.message} className="sm:col-span-2">
          <Entrada id="tf-n" placeholder="Ej. Bodega Doña Rosa" aria-invalid={!!errors.nombre} {...register("nombre")} />
        </Campo>
        <Campo label="Rubro" htmlFor="tf-r">
          <Selector id="tf-r" {...register("rubro")}>{RUBROS.map((r) => <option key={r}>{r}</option>)}</Selector>
        </Campo>
        <Campo label="Distrito" htmlFor="tf-d" error={errors.distrito?.message}>
          <Selector id="tf-d" aria-invalid={!!errors.distrito} {...register("distrito")}>
            <option value="">Selecciona un distrito</option>
            {DISTRITOS.map((d) => <option key={d} value={d}>{d}</option>)}
          </Selector>
        </Campo>
        <Campo label="RUC" htmlFor="tf-ruc" error={errors.ruc?.message}>
          <Entrada
            id="tf-ruc"
            inputMode="numeric"
            placeholder="10XXXXXXXXX"
            aria-invalid={!!errors.ruc}
            {...register("ruc", { onChange: (e: React.ChangeEvent<HTMLInputElement>) => setValue("ruc", soloDigitos(e.target.value).slice(0, 11)) })}
          />
        </Campo>
        <Campo label="Dirección" htmlFor="tf-dir"><Entrada id="tf-dir" {...register("direccion")} /></Campo>
      </Tarjeta>
      <Tarjeta className="p-5 grid gap-4 sm:grid-cols-2">
        <h2 className="sm:col-span-2 font-display font-bold text-lg text-ink">Titular</h2>
        <Campo label="Nombre y apellidos" htmlFor="tf-t" error={errors.titularNombre?.message} className="sm:col-span-2">
          <Entrada id="tf-t" autoComplete="name" aria-invalid={!!errors.titularNombre} {...register("titularNombre")} />
        </Campo>
        <Campo label="Celular" htmlFor="tf-c" error={errors.titularTelefono?.message}>
          <Entrada id="tf-c" inputMode="numeric" placeholder="987 654 321" aria-invalid={!!errors.titularTelefono} {...register("titularTelefono")} />
        </Campo>
        <Campo label="Correo" htmlFor="tf-e" error={errors.titularEmail?.message}>
          <Entrada id="tf-e" type="email" inputMode="email" placeholder="nombre@correo.pe" aria-invalid={!!errors.titularEmail} {...register("titularEmail")} />
        </Campo>
        <Campo label={esNuevo ? "Contraseña" : "Nueva contraseña"} htmlFor="tf-p" hint={esNuevo ? `Mínimo ${LONGITUD_MINIMA_CONTRASENA} caracteres.` : `Opcional. Mínimo ${LONGITUD_MINIMA_CONTRASENA} caracteres.`} error={errors.contrasenaTitular?.message} className="sm:col-span-2">
            <CampoContrasena id="tf-p" autoComplete="new-password" aria-invalid={!!errors.contrasenaTitular} {...register("contrasenaTitular")} />
        </Campo>
      </Tarjeta>
      {esNuevo && (
        <Tarjeta className="p-5 flex flex-col gap-3">
          <h2 className="font-display font-bold text-lg text-ink">Primer plan</h2>
          {planes.isPending ? (
            <EsqueletoDato className="h-24" />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Primer plan">
              {disponibles.map((p) => (
                <label key={p.id} className={cn("flex items-start gap-3 p-4 rounded-md border-2 cursor-pointer", planElegido === p.id ? "border-brand bg-surface-soft" : "border-line")}>
                  <input type="radio" value={p.id} className="mt-1 accent-[var(--brand)] size-4" {...register("planId")} />
                  <span>
                    <span className="block font-semibold text-ink">{p.nombre} · {formatSoles(p.precio)}</span>
                    <span className="block text-sm text-muted">{describirCupo(p.maxTrabajadores)} · {p.duracionDias} días</span>
                  </span>
                </label>
              ))}
            </div>
          )}
          {errors.planId && <p className="text-[13px] text-danger">{errors.planId.message}</p>}
        </Tarjeta>
      )}
      <ErrorFormulario>{(guardar.isError || cambiarContrasena.isError) && mensajeDeError(guardar.error ?? cambiarContrasena.error)}</ErrorFormulario>
      <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
        <Boton variant="ghost" onClick={volver}>Cancelar</Boton>
        <Boton type="submit" cargando={guardar.isPending || cambiarContrasena.isPending}>{esNuevo ? "Registrar titular" : "Guardar cambios"}</Boton>
      </div>
    </form>
  );
}
