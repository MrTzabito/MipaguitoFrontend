import { ContactoSoporte, EstadoVacio } from "@/compartido/componentes";
import { Tarjeta } from "@/compartido/ui";
import { formatFecha } from "@/compartido/utilidades";

export type MotivoBloqueo = "suscripcion_vencida" | "cuenta_suspendida";

type Props = {
  motivo: MotivoBloqueo;
  /** El trabajador no puede renovar: solo se le pide avisar al dueño. */
  esTrabajador: boolean;
  negocio: string;
  vencioEl?: Date;
};

/** Pantalla que reemplaza al contenido cuando el negocio no tiene acceso a sus pagos. */
export function AccesoBloqueado({ motivo, esTrabajador, negocio, vencioEl }: Props) {
  const suspendida = motivo === "cuenta_suspendida";
  const titulo = esTrabajador ? "Tu negocio no tiene acceso ahora" : suspendida ? "Tu cuenta está pausada" : "Tu suscripción venció";
  const texto = esTrabajador
    ? `La ${suspendida ? "cuenta" : "suscripción"} de ${negocio} ${suspendida ? "está pausada" : "venció"}. Avísale al dueño para que la ${suspendida ? "reactive" : "renueve"} y vuelves a ver los pagos.`
    : suspendida
      ? "El equipo de MiPaguito pausó tu cuenta. Mientras tanto, tú y tus trabajadores no pueden ver pagos. Escríbenos para reactivarla."
      : `Venció el ${vencioEl ? formatFecha(vencioEl) : "—"}. Pide tu renovación y tú y tus trabajadores vuelven a ver los pagos.`;

  return (
    <Tarjeta className="max-w-[520px] mx-auto w-full">
      <EstadoVacio animo="protegido" title={titulo} text={texto} action={!esTrabajador && <ContactoSoporte conCorreo={!suspendida} />} />
    </Tarjeta>
  );
}
