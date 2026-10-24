import { useRef, useState } from "react";
import { useUsuario } from "@/modulos/autenticacion";
import { EncabezadoPagina } from "@/compartido/componentes";
import { mensajeDeError } from "@/compartido/lib/http";
import { Boton, ErrorFormulario, Icono, Tarjeta } from "@/compartido/ui";
import { primerNombre } from "@/compartido/utilidades";
import { esCodigoSeguridad } from "../../dominio";
import { EntradaCodigo } from "../componentes/EntradaCodigo";
import { PanelResultado } from "../componentes/PanelResultado";
import { useValidarPago } from "../hooks/useValidacion";

/** Pantalla principal del trabajador: el cliente dicta su código y el sistema confirma el pago. */
export function PaginaValidarPago() {
  const usuario = useUsuario();
  const entrada = useRef<HTMLInputElement>(null);
  const [codigo, setCodigo] = useState("");
  const validar = useValidarPago();

  const enviar = (c = codigo) => {
    if (esCodigoSeguridad(c)) validar.mutate({ codigo: c });
  };
  const reiniciar = () => {
    validar.reset();
    setCodigo("");
    setTimeout(() => entrada.current?.focus(), 0);
  };
  // Al completar los 3 dígitos se valida solo: menos toques con el cliente esperando.
  const alEscribir = (c: string) => {
    setCodigo(c);
    if (esCodigoSeguridad(c)) enviar(c);
  };

  return (
    <div className="flex flex-col gap-4">
      <EncabezadoPagina
        title="Validar pago"
        subtitle={`Hola, ${primerNombre(usuario.nombre)}. Atiendes en ${usuario.negocio?.nombre ?? "tu negocio"}.`}
      />
      {validar.data ? (
        <PanelResultado
          resultado={validar.data}
          eligiendo={validar.isPending}
          onElegir={(p) => validar.mutate({ codigo, pagoId: p.id })}
          onOtro={reiniciar}
        />
      ) : (
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            enviar();
          }}
        >
          <EntradaCodigo ref={entrada} value={codigo} onChange={alEscribir} disabled={validar.isPending} />
          <ErrorFormulario>{validar.isError && mensajeDeError(validar.error)}</ErrorFormulario>
          <Boton type="submit" size="lg" block disabled={!esCodigoSeguridad(codigo)} cargando={validar.isPending}>
            {validar.isPending ? "Buscando el pago…" : "Validar"}
          </Boton>
        </form>
      )}
      <Tarjeta className="p-4 flex gap-3 items-start">
        <Icono name="shield" className="text-brand mt-0.5" />
        <p className="text-sm leading-relaxed text-ink-2">
          Pide al cliente el <b>código de seguridad de 3 dígitos</b> que aparece en su Yape. Solo se validan pagos de hoy y cada pago una sola vez.
        </p>
      </Tarjeta>
    </div>
  );
}
