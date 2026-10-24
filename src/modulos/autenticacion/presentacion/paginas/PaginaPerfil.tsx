import { useState } from "react";
import { Avatar, EncabezadoPagina } from "@/compartido/componentes";
import { AVISO_LEGAL } from "@/compartido/constantes/soporte";
import { rutas } from "@/compartido/constantes/rutas";
import { OPCIONES_TEMA, useTema, useVolver } from "@/compartido/hooks";
import { Tarjeta, DialogoConfirmacion, Icono, Segmentado } from "@/compartido/ui";
import { descripcionDelUsuario } from "../../dominio";
import { DialogoCambiarContrasena } from "../componentes/DialogoCambiarContrasena";
import { useSesion, useUsuario } from "../ProveedorSesion";

export function PaginaPerfil() {
  const usuario = useUsuario();
  const { cerrarSesion } = useSesion();
  const { tema, setTema } = useTema();
  const volver = useVolver(rutas.inicio(usuario.rol));
  const [cambiarClave, setCambiarClave] = useState(false);
  const [salir, setSalir] = useState(false);
  const [saliendo, setSaliendo] = useState(false);
  const esTrabajador = usuario.rol === "trabajador";
  const puedeCambiarClave = !esTrabajador;

  return (
    <div className="flex flex-col gap-4 max-w-[640px]">
      <EncabezadoPagina title={esTrabajador ? "Perfil" : "Perfil y seguridad"} onBack={esTrabajador ? undefined : volver} />
      <Tarjeta className="flex items-center gap-4 p-5">
        <Avatar name={usuario.nombre} className="size-16 text-xl" />
        <div className="min-w-0">
          <div className="font-display font-bold text-lg text-ink truncate">{usuario.nombre}</div>
          <div className="text-sm text-muted">{descripcionDelUsuario(usuario)}</div>
          <div className="text-sm text-subtle truncate">{usuario.identificador}</div>
        </div>
      </Tarjeta>
      <Tarjeta className="divide-y divide-line">
        <div className="flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="flex items-center gap-3"><Icono name="sun" className="text-ink-2" /><span className="font-semibold text-ink">Apariencia</span></div>
          <Segmentado value={tema} onChange={setTema} options={OPCIONES_TEMA} />
        </div>
        {puedeCambiarClave && (
          <button type="button" onClick={() => setCambiarClave(true)} className="w-full flex items-center gap-3 p-4 text-left cursor-pointer hover:bg-surface-soft/60 min-h-14">
            <Icono name="key" className="text-ink-2" />
            <span className="flex-1 font-semibold text-ink">Cambiar contraseña</span>
            <Icono name="chevron-right" className="text-subtle" />
          </button>
        )}
        <button type="button" onClick={() => setSalir(true)} className="w-full flex items-center gap-3 p-4 text-left cursor-pointer hover:bg-surface-soft/60 min-h-14 text-danger">
          <Icono name="logout" />
          <span className="flex-1 font-semibold">Cerrar sesión</span>
        </button>
      </Tarjeta>
      <p className="text-xs text-subtle leading-relaxed">{AVISO_LEGAL}</p>

      {puedeCambiarClave && <DialogoCambiarContrasena open={cambiarClave} onClose={() => setCambiarClave(false)} />}
      <DialogoConfirmacion
        open={salir}
        onClose={() => setSalir(false)}
        title="¿Cerrar sesión?"
        text="Tendrás que entrar de nuevo con tu usuario y contraseña para ver los pagos."
        confirmLabel="Sí, cerrar sesión"
        cargando={saliendo}
        onConfirm={() => {
          setSaliendo(true);
          void cerrarSesion();
        }}
      />
    </div>
  );
}
