import { Link, isRouteErrorResponse, useRouteError } from "react-router";
import { EstadoVacio } from "@/compartido/componentes";
import { rutas } from "@/compartido/constantes/rutas";
import { Boton, variantesBoton, Tarjeta } from "@/compartido/ui";

export function NoEncontrado() {
  return (
    <div className="min-h-[60vh] grid place-items-center p-4">
      <Tarjeta className="max-w-[480px] w-full">
        <EstadoVacio icon="search" title="Esta página no existe" text="Puede que el enlace esté mal escrito o que la página se haya movido." action={<Link to={rutas.raiz} className={variantesBoton()}>Ir al inicio</Link>} />
      </Tarjeta>
    </div>
  );
}

/** Captura errores de render o de carga de rutas para que la app no quede en blanco. */
export function ErrorDeRuta() {
  const error = useRouteError();
  if (isRouteErrorResponse(error) && error.status === 404) return <NoEncontrado />;
  return (
    <div className="min-h-screen grid place-items-center p-4">
      <Tarjeta className="max-w-[480px] w-full">
        <EstadoVacio
          icon="alert"
          title="Algo salió mal"
          text="Tuvimos un problema al mostrar esta pantalla. Vuelve a cargarla; si sigue pasando, avísanos."
          action={<Boton icon="refresh" onClick={() => window.location.reload()}>Volver a cargar</Boton>}
        />
      </Tarjeta>
    </div>
  );
}
