import { useMemo } from "react";
import { agruparPorDia, type Pago } from "../../dominio";
import { ListaPagos } from "./TarjetaPago";

type Props = { pagos: Pago[]; ahora: Date; onOpen: (p: Pago) => void; nuevos?: ReadonlySet<string>; mostrarCodigo?: boolean };

export function PagosAgrupados({ pagos, ahora, onOpen, nuevos, mostrarCodigo }: Props) {
  const grupos = useMemo(() => agruparPorDia(pagos, ahora), [pagos, ahora]);
  return (
    <div className="flex flex-col gap-5">
      {grupos.map((g) => (
        <section key={g.clave} className="flex flex-col gap-2">
          <h2 className="label-caps first-letter:uppercase">{g.etiqueta}</h2>
          <ListaPagos pagos={g.pagos} ahora={ahora} onOpen={onOpen} nuevos={nuevos} mostrarCodigo={mostrarCodigo} />
        </section>
      ))}
    </div>
  );
}
