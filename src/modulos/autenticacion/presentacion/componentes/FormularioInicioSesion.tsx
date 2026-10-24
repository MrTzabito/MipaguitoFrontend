import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { mensajeDeError } from "@/compartido/lib/http";
import { Boton, Campo, ErrorFormulario, Entrada } from "@/compartido/ui";
import type { Credenciales } from "../../dominio";
import { esquemaInicioSesion, type ValoresInicioSesion } from "../formularios/esquemasAutenticacion";
import { CampoContrasena } from "./CampoContrasena";

export type CuentaDePrueba = Credenciales & { etiqueta: string };

type Props = {
  onIngresar: (valores: ValoresInicioSesion) => void;
  onOlvido: () => void;
  ingresando: boolean;
  error: unknown;
  cuentasDePrueba?: CuentaDePrueba[];
};

export function FormularioInicioSesion({ onIngresar, onOlvido, ingresando, error, cuentasDePrueba }: Props) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm<ValoresInicioSesion>({
    resolver: zodResolver(esquemaInicioSesion),
    defaultValues: { usuario: "", contrasena: "" },
  });

  return (
    <form onSubmit={handleSubmit(onIngresar)} noValidate className="flex flex-col gap-4">
      <div>
        <h1 className="font-display font-bold text-[28px] leading-9 text-ink">Hola de nuevo</h1>
        <p className="text-[15px] text-muted">Entra para ver los pagos de tu negocio.</p>
      </div>
      <Campo label="Usuario o correo" htmlFor="lg-u" error={errors.usuario?.message}>
        <Entrada id="lg-u" autoComplete="username" autoCapitalize="none" aria-invalid={!!errors.usuario} {...register("usuario")} />
      </Campo>
      <Campo label="Contraseña" htmlFor="lg-p" error={errors.contrasena?.message}>
        <CampoContrasena id="lg-p" autoComplete="current-password" aria-invalid={!!errors.contrasena} {...register("contrasena")} />
      </Campo>
      <ErrorFormulario>{error ? mensajeDeError(error) : null}</ErrorFormulario>
      <Boton type="submit" size="lg" block cargando={ingresando}>{ingresando ? "Entrando…" : "Entrar"}</Boton>
      <button type="button" onClick={onOlvido} className="self-center min-h-11 px-3 text-[15px] font-semibold text-accent-text hover:underline cursor-pointer">
        ¿Olvidaste tu contraseña?
      </button>
      {cuentasDePrueba && cuentasDePrueba.length > 0 && (
        <div className="flex flex-col gap-2 p-3 rounded-md border border-dashed border-line">
          <span className="label-caps">Cuentas de prueba (datos simulados)</span>
          <div className="flex flex-wrap gap-2">
            {cuentasDePrueba.map((c) => (
              <button
                key={c.usuario}
                type="button"
                onClick={() => reset({ usuario: c.usuario, contrasena: c.contrasena })}
                className="min-h-9 px-3 rounded-full border border-line bg-surface text-[13px] font-semibold text-ink-2 cursor-pointer hover:bg-surface-soft"
              >
                {c.etiqueta}
              </button>
            ))}
          </div>
        </div>
      )}
    </form>
  );
}
