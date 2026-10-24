import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Avatar, EstadoError, EncabezadoPagina, EsqueletoDato } from "@/compartido/componentes";
import { OPCIONES_TEMA, useTema } from "@/compartido/hooks";
import { mensajeDeError } from "@/compartido/lib/http";
import { Insignia, Boton, Tarjeta, Campo, ErrorFormulario, Entrada, Selector, Segmentado, Interruptor, useAviso } from "@/compartido/ui";
import { esCelularPeruano, esCorreo } from "@/compartido/utilidades";
import { configuracionRepositorio } from "../dependencias";
import { DIAS_AVISO_PERMITIDOS, type AvisosAdministrador, type CambiosConfiguracion, type ConfiguracionPlataforma, type DiasAviso } from "../dominio/configuracion";

const CLAVE = ["configuracion"] as const;

const soporteSchema = z.object({
  correo: z.string().trim().refine(esCorreo, "Revisa el correo de soporte."),
  whatsapp: z.string().refine(esCelularPeruano, "El WhatsApp tiene 9 dígitos y empieza con 9."),
  diasAviso: z.string(),
});
type SoporteValores = z.infer<typeof soporteSchema>;

const AVISOS: { clave: keyof AvisosAdministrador; titulo: string; detalle: string }[] = [
  { clave: "porVencer", titulo: "Suscripciones por vencer", detalle: "Resumen diario a las 8:00 a. m." },
  { clave: "vencida", titulo: "Suscripciones vencidas", detalle: "En cuanto un titular pierde el acceso." },
  { clave: "titularNuevo", titulo: "Titular nuevo registrado", detalle: "Cuando alguien del equipo registra un negocio." },
];

export function PaginaConfiguracion() {
  const configuracion = useQuery({ queryKey: CLAVE, queryFn: () => configuracionRepositorio.obtener(), retry: false });
  return (
    <div className="flex flex-col gap-5 max-w-[820px]">
      <EncabezadoPagina title="Configuración" subtitle="Ajustes generales de la plataforma" />
      {configuracion.isError ? (
        <EstadoError error={configuracion.error} onRetry={() => void configuracion.refetch()} />
      ) : configuracion.isPending ? (
        <EsqueletoDato className="h-[420px]" />
      ) : (
        <Contenido configuracion={configuracion.data} />
      )}
    </div>
  );
}

function useGuardarConfiguracion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (cambios: CambiosConfiguracion) => configuracionRepositorio.guardar(cambios),
    onSuccess: (c) => qc.setQueryData(CLAVE, c),
  });
}

function Contenido({ configuracion: c }: { configuracion: ConfiguracionPlataforma }) {
  const toast = useAviso();
  const { tema, setTema } = useTema();
  const guardar = useGuardarConfiguracion();
  const guardarAvisos = useGuardarConfiguracion();
  const { register, handleSubmit, formState: { errors } } = useForm<SoporteValores>({
    resolver: zodResolver(soporteSchema),
    values: { correo: c.soporte.correo, whatsapp: c.soporte.whatsapp, diasAviso: String(c.diasAvisoVencimiento) },
  });

  const enviar = handleSubmit((v) =>
    guardar.mutate(
      { soporte: { correo: v.correo, whatsapp: v.whatsapp }, diasAvisoVencimiento: Number(v.diasAviso) as DiasAviso },
      { onSuccess: () => toast({ title: "Configuración guardada" }) },
    ),
  );

  const cambiarAviso = (clave: keyof AvisosAdministrador, valor: boolean) =>
    guardarAvisos.mutate({ avisos: { ...c.avisos, [clave]: valor } }, { onError: (e) => toast({ title: "No se pudo guardar", meta: mensajeDeError(e) }) });

  return (
    <>
      <form onSubmit={enviar} noValidate>
        <Tarjeta className="p-5 grid gap-4 sm:grid-cols-2">
          <h2 className="sm:col-span-2 font-display font-bold text-lg text-ink">Contacto de soporte</h2>
          <Campo label="Correo de soporte" htmlFor="cf-s" error={errors.correo?.message}><Entrada id="cf-s" type="email" aria-invalid={!!errors.correo} {...register("correo")} /></Campo>
          <Campo label="WhatsApp de soporte" htmlFor="cf-w" error={errors.whatsapp?.message}><Entrada id="cf-w" inputMode="tel" aria-invalid={!!errors.whatsapp} {...register("whatsapp")} /></Campo>
          <h2 className="sm:col-span-2 font-display font-bold text-lg text-ink mt-2">Suscripciones</h2>
          <Campo label="Avisar antes del vencimiento" htmlFor="cf-a" hint="Días antes para mostrar «Por vencer».">
            <Selector id="cf-a" {...register("diasAviso")}>{DIAS_AVISO_PERMITIDOS.map((d) => <option key={d} value={d}>{d} días</option>)}</Selector>
          </Campo>
          <Campo label="Días de gracia" htmlFor="cf-g" hint="Por regla de negocio, el acceso se corta al vencer.">
            <Selector id="cf-g" value={c.diasGracia} disabled onChange={() => undefined}><option value={0}>0 días</option></Selector>
          </Campo>
          <div className="sm:col-span-2 flex flex-col gap-3">
            <ErrorFormulario>{guardar.isError && mensajeDeError(guardar.error)}</ErrorFormulario>
            <Boton type="submit" className="self-end" cargando={guardar.isPending}>Guardar cambios</Boton>
          </div>
        </Tarjeta>
      </form>
      <Tarjeta className="divide-y divide-line">
        <h2 className="p-5 pb-3 font-display font-bold text-lg text-ink">Avisos al equipo administrador</h2>
        {AVISOS.map((a) => (
          <div key={a.clave} className="flex items-center gap-3 p-4">
            <div className="flex-1"><div className="font-semibold text-ink">{a.titulo}</div><div className="text-sm text-subtle">{a.detalle}</div></div>
            <Interruptor checked={c.avisos[a.clave]} label={a.titulo} disabled={guardarAvisos.isPending} onChange={(v) => cambiarAviso(a.clave, v)} />
          </div>
        ))}
      </Tarjeta>
      <Tarjeta className="p-5 flex flex-wrap items-center justify-between gap-3">
        <div><div className="font-semibold text-ink">Apariencia</div><div className="text-sm text-subtle">Solo para este equipo</div></div>
        <Segmentado value={tema} onChange={setTema} options={OPCIONES_TEMA} />
      </Tarjeta>
      <Tarjeta className="p-5 flex flex-col gap-3">
        <h2 className="font-display font-bold text-lg text-ink">Administradores</h2>
        {c.administradores.map((a) => (
          <div key={a.email} className="flex items-center gap-3">
            <Avatar name={a.nombre} className="size-10 text-sm" />
            <div className="flex-1 min-w-0"><div className="font-semibold text-ink">{a.nombre}</div><div className="text-sm text-subtle truncate">{a.email}</div></div>
            <Insignia tone="off" dot={false}>{a.cargo}</Insignia>
          </div>
        ))}
      </Tarjeta>
    </>
  );
}
