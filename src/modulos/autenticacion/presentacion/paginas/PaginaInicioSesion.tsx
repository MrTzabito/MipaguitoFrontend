import { Navigate, useLocation, useNavigate } from "react-router";
import { rutas } from "@/compartido/constantes/rutas";
import { PlantillaAutenticacion } from "../componentes/PlantillaAutenticacion";
import { FormularioInicioSesion, type CuentaDePrueba } from "../componentes/FormularioInicioSesion";
import { useSesion } from "../ProveedorSesion";

type EstadoNavegacion = { desde?: string } | null;

function destinoPermitido(desde: string | undefined, rol: "admin" | "titular" | "trabajador") {
  const inicio = rutas.inicio(rol);
  return desde === inicio || desde?.startsWith(`${inicio}/`) ? desde : inicio;
}

export function PaginaInicioSesion({ cuentasDePrueba }: { cuentasDePrueba?: CuentaDePrueba[] }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { usuario, iniciarSesion, iniciando, errorInicio } = useSesion();
  const desde = (location.state as EstadoNavegacion)?.desde;

  if (usuario) return <Navigate to={destinoPermitido(desde, usuario.rol)} replace />;

  return (
    <PlantillaAutenticacion>
      <FormularioInicioSesion
        onIngresar={(c) => void iniciarSesion(c).catch(() => undefined)}
        onOlvido={() => void navigate(rutas.recuperar)}
        ingresando={iniciando}
        error={errorInicio}
        cuentasDePrueba={cuentasDePrueba}
      />
    </PlantillaAutenticacion>
  );
}
