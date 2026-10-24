import { Boton, Icono, Modal } from "@/compartido/ui";
import type { Equipo } from "../../dominio";

export function DialogoLimitePlan({ cupo, onClose }: { cupo: Equipo["cupo"] | null; onClose: () => void }) {
  return (
    <Modal open={!!cupo} onClose={onClose} labelledBy="lim-t">
      {cupo && (
        <div className="p-6 flex flex-col gap-3">
          <span className="grid place-items-center size-12 rounded-full bg-warning-bg text-warning"><Icono name="users" size={24} /></span>
          <h2 id="lim-t" className="font-display font-bold text-xl text-ink">Llegaste al límite de tu plan</h2>
          <p className="text-[15px] leading-relaxed text-muted">
            El plan {cupo.plan} permite {cupo.maximo} trabajadores activos. Para sumar a alguien, desactiva a otro trabajador o pide al equipo de MiPaguito un plan más grande.
          </p>
          <Boton className="mt-3 self-end" onClick={onClose} data-autofocus>Entendido</Boton>
        </div>
      )}
    </Modal>
  );
}
