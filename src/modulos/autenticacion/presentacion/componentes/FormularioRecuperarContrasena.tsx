import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Monedita } from "@/compartido/componentes";
import { mensajeDeError } from "@/compartido/lib/http";
import { Boton, Tarjeta, Campo, ErrorFormulario, Icono, Entrada } from "@/compartido/ui";
import { soloDigitos } from "@/compartido/utilidades";
import { LONGITUD_MINIMA_CONTRASENA } from "../../dominio";
import { esquemaCodigo, esquemaIdentificador, esquemaNuevaContrasena } from "../formularios/esquemasAutenticacion";
import { useRestablecerContrasena, useSolicitarCodigo, useVerificarCodigo } from "../hooks/useCuenta";
import { CampoContrasena } from "./CampoContrasena";

type Paso = { n: 1 } | { n: 2; identificador: string; destino: string } | { n: 3; token: string } | { n: 4 };

export function FormularioRecuperarContrasena({ onVolver }: { onVolver: () => void }) {
  const [paso, setPaso] = useState<Paso>({ n: 1 });

  if (paso.n === 4) {
    return (
      <Tarjeta className="flex flex-col items-center text-center gap-3 p-6">
        <Monedita animo="protegido" />
        <h1 className="font-display font-bold text-2xl text-ink">Listo, contraseña nueva</h1>
        <p className="text-muted">Ya puedes entrar con ella.</p>
        <Boton block onClick={onVolver} className="mt-2">Volver a entrar</Boton>
      </Tarjeta>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <button type="button" onClick={onVolver} className="self-start inline-flex items-center gap-2 min-h-11 -ml-2 px-2 text-[15px] font-semibold text-ink-2 cursor-pointer rounded-md hover:bg-surface">
        <Icono name="arrow-left" size={18} />Volver
      </button>
      {paso.n === 1 && <PasoIdentificador onListo={(identificador, destino) => setPaso({ n: 2, identificador, destino })} />}
      {paso.n === 2 && <PasoCodigo identificador={paso.identificador} destino={paso.destino} onListo={(token) => setPaso({ n: 3, token })} />}
      {paso.n === 3 && <PasoNuevaContrasena token={paso.token} onListo={() => setPaso({ n: 4 })} />}
    </div>
  );
}

function Encabezado({ n, titulo, texto }: { n: number; titulo: string; texto: string }) {
  return (
    <div>
      <span className="label-caps">Paso {n} de 3</span>
      <h1 className="font-display font-bold text-[28px] leading-9 text-ink mt-1">{titulo}</h1>
      <p className="text-[15px] text-muted">{texto}</p>
    </div>
  );
}

function PasoIdentificador({ onListo }: { onListo: (identificador: string, destino: string) => void }) {
  const solicitar = useSolicitarCodigo();
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(esquemaIdentificador), defaultValues: { identificador: "" } });
  const enviar = handleSubmit(({ identificador }) => solicitar.mutate(identificador, { onSuccess: ({ destino }) => onListo(identificador, destino) }));
  return (
    <form onSubmit={enviar} noValidate className="flex flex-col gap-4">
      <Encabezado n={1} titulo="Recupera tu contraseña" texto="Te enviaremos un código de 6 dígitos." />
      <Campo label="Usuario, correo o celular" htmlFor="rc-c" error={errors.identificador?.message}>
        <Entrada id="rc-c" autoCapitalize="none" aria-invalid={!!errors.identificador} {...register("identificador")} />
      </Campo>
      <ErrorFormulario>{solicitar.isError && mensajeDeError(solicitar.error)}</ErrorFormulario>
      <Boton type="submit" size="lg" block cargando={solicitar.isPending}>Enviar código</Boton>
    </form>
  );
}

function PasoCodigo({ identificador, destino, onListo }: { identificador: string; destino: string; onListo: (token: string) => void }) {
  const verificar = useVerificarCodigo();
  const { register, handleSubmit, setValue, formState: { errors } } = useForm({ resolver: zodResolver(esquemaCodigo), defaultValues: { codigo: "" } });
  const enviar = handleSubmit(({ codigo }) => verificar.mutate({ identificador, codigo }, { onSuccess: ({ tokenRecuperacion }) => onListo(tokenRecuperacion) }));
  return (
    <form onSubmit={enviar} noValidate className="flex flex-col gap-4">
      <Encabezado n={2} titulo="Escribe el código" texto={`Lo enviamos a ${destino}. Vence en 10 minutos.`} />
      <Campo label="Código" htmlFor="rc-k" error={errors.codigo?.message}>
        <Entrada
          id="rc-k"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          placeholder="••••••"
          aria-invalid={!!errors.codigo}
          className="text-center text-2xl tracking-[.4em] font-display font-bold"
          {...register("codigo", { onChange: (e: React.ChangeEvent<HTMLInputElement>) => setValue("codigo", soloDigitos(e.target.value)) })}
        />
      </Campo>
      <ErrorFormulario>{verificar.isError && mensajeDeError(verificar.error)}</ErrorFormulario>
      <Boton type="submit" size="lg" block cargando={verificar.isPending}>Validar código</Boton>
    </form>
  );
}

function PasoNuevaContrasena({ token, onListo }: { token: string; onListo: () => void }) {
  const restablecer = useRestablecerContrasena();
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(esquemaNuevaContrasena), defaultValues: { nueva: "" } });
  const enviar = handleSubmit(({ nueva }) => restablecer.mutate({ token, nueva }, { onSuccess: onListo }));
  return (
    <form onSubmit={enviar} noValidate className="flex flex-col gap-4">
      <Encabezado n={3} titulo="Crea una contraseña nueva" texto={`Usa al menos ${LONGITUD_MINIMA_CONTRASENA} caracteres.`} />
      <Campo label="Contraseña nueva" htmlFor="rc-n" error={errors.nueva?.message}>
        <CampoContrasena id="rc-n" autoComplete="new-password" aria-invalid={!!errors.nueva} {...register("nueva")} />
      </Campo>
      <ErrorFormulario>{restablecer.isError && mensajeDeError(restablecer.error)}</ErrorFormulario>
      <Boton type="submit" size="lg" block cargando={restablecer.isPending}>Guardar contraseña</Boton>
    </form>
  );
}
