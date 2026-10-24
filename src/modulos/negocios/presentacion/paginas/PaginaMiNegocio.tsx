import { useId, useState } from "react";
import { EstadoError, EncabezadoPagina, EsqueletoDato } from "@/compartido/componentes";
import { rutas } from "@/compartido/constantes/rutas";
import { useVolver } from "@/compartido/hooks";
import { mensajeDeError } from "@/compartido/lib/http";
import { Insignia, Boton, Tarjeta, Campo, Icono, Entrada, Modal, useAviso } from "@/compartido/ui";
import type { MiNegocio } from "../../dominio";
import { useDesvincularDispositivo, useDispositivos, useMiNegocio, useVincularDispositivo } from "../hooks/useNegocios";

export function PaginaMiNegocio() {
  const volver = useVolver(rutas.titular.mas);
  const negocio = useMiNegocio();
  return (
    <div className="flex flex-col gap-5 max-w-[760px]">
      <EncabezadoPagina title="Mi negocio" onBack={volver} />
      {negocio.isError ? (
        <EstadoError error={negocio.error} onRetry={() => void negocio.refetch()} />
      ) : negocio.isPending ? (
        <EsqueletoDato className="h-[420px]" />
      ) : (
        <Contenido negocio={negocio.data} />
      )}
    </div>
  );
}

function Contenido({ negocio }: { negocio: MiNegocio }) {
  const [afiliando, setAfiliando] = useState(false);

  return (
    <>
      <Tarjeta className="p-5 flex items-center gap-4">
        <span className="grid place-items-center size-14 rounded-lg bg-brand text-brand-ink"><Icono name="store" size={28} /></span>
        <div className="min-w-0">
          <div className="font-display font-bold text-lg text-ink">{negocio.nombre}</div>
        </div>
      </Tarjeta>
      <Tarjeta className="p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3"><h2 className="font-display font-bold text-lg text-ink">Cuenta Yape vinculada</h2><Boton size="sm" icon="plus" onClick={() => setAfiliando(true)}>Afiliar celular</Boton></div>
        {negocio.cuentaYape ? <div className="flex items-center gap-3 p-3 rounded-[12px] bg-surface-soft"><Icono name="wallet" className="text-brand" /><div className="flex-1"><div className="font-semibold text-ink">{negocio.cuentaYape.celularEnmascarado}</div><div className="text-sm text-subtle">A nombre de {negocio.cuentaYape.titularCuenta}</div></div>{negocio.cuentaYape.conectada ? <Insignia tone="ok">Conectada</Insignia> : <Insignia tone="no">Desconectada</Insignia>}</div> : <p className="text-sm text-muted">Aún no hay una cuenta vinculada.</p>}
        <Dispositivos />
      </Tarjeta>
      <DialogoAfiliarDispositivo open={afiliando} onClose={() => setAfiliando(false)} />
    </>
  );
}

function Dispositivos() {
  const dispositivos = useDispositivos();
  const desvincular = useDesvincularDispositivo();
  const toast = useAviso();
  const [quitados, setQuitados] = useState<string[]>([]);
  if (dispositivos.isPending) return null;
  const lista = dispositivos.data?.filter((d) => d.activo && !quitados.includes(d.id)) ?? [];
  return <div className="pt-4 mt-1 border-t border-line flex flex-col gap-3"><h2 className="font-display font-bold text-lg text-ink">Celulares afiliados</h2>{lista.length ? lista.map((d) => <div key={d.id} className="flex items-center gap-3 p-3 rounded-md bg-surface-soft"><Icono name="smartphone" className="text-brand" /><div className="flex-1"><div className="font-semibold text-ink">{d.nombre}</div><div className="text-sm text-subtle">{d.celularEnmascarado ?? "Celular autorizado"}</div></div><Insignia tone={d.activo ? "ok" : "off"}>{d.activo ? "Activo" : "Inactivo"}</Insignia><Boton variant="ghost" size="sm" disabled={desvincular.isPending} onClick={() => desvincular.mutate(d.id, { onSuccess: () => { setQuitados((ids) => [...ids, d.id]); localStorage.removeItem("dispositivoToken"); toast({ title: "Celular desvinculado" }); }, onError: (e) => toast({ title: "No se pudo desvincular", meta: mensajeDeError(e) }) })}>Quitar</Boton></div>) : <p className="text-sm text-muted">Aún no has afiliado celulares.</p>}</div>;
}

function DialogoAfiliarDispositivo({ open, onClose }: { open: boolean; onClose: () => void }) {
  const tituloId = useId(); const toast = useAviso(); const vincular = useVincularDispositivo(); const [nombre, setNombre] = useState(""); const [celular, setCelular] = useState(""); const [titular, setTitular] = useState(""); const [token, setToken] = useState<string | null>(null);
  const enviar = () => vincular.mutate({ nombre: nombre.trim(), celularEnmascarado: celular.trim(), titularCuenta: titular.trim() }, { onSuccess: (d) => { localStorage.setItem("dispositivoToken", d.token); setToken(d.token); }, onError: (e) => toast({ title: "No se pudo afiliar", meta: mensajeDeError(e) }) });
  const cerrar = () => { setToken(null); setNombre(""); setCelular(""); setTitular(""); onClose(); };
  return <Modal open={open} onClose={cerrar} labelledBy={tituloId}><div className="p-6 flex flex-col gap-4"><h2 id={tituloId} className="font-display font-bold text-xl text-ink">Afiliar celular</h2>{token ? <><p className="text-sm text-warning">Guarda este token ahora: por seguridad no volverá a mostrarse.</p><code className="p-3 rounded-md bg-surface-soft break-all text-sm">{token}</code><Boton onClick={() => void navigator.clipboard.writeText(token)}>Copiar token</Boton><Boton variant="ghost" onClick={cerrar}>Listo</Boton></> : <><Campo label="Nombre del celular" htmlFor="dc-n"><Entrada id="dc-n" value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Ej. Celular de caja" /></Campo><Campo label="Celular" htmlFor="dc-c"><Entrada id="dc-c" value={celular} onChange={(e) => setCelular(e.target.value)} /></Campo><Campo label="Titular de la cuenta" htmlFor="dc-t"><Entrada id="dc-t" value={titular} onChange={(e) => setTitular(e.target.value)} /></Campo><div className="flex justify-end gap-3"><Boton variant="ghost" onClick={cerrar}>Cancelar</Boton><Boton disabled={!nombre.trim() || !celular.trim() || !titular.trim()} cargando={vincular.isPending} onClick={enviar}>Afiliar</Boton></div></>}</div></Modal>;
}
