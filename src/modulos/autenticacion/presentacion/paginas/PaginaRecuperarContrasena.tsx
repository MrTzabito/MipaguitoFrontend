import { useNavigate } from "react-router";
import { rutas } from "@/compartido/constantes/rutas";
import { PlantillaAutenticacion } from "../componentes/PlantillaAutenticacion";
import { FormularioRecuperarContrasena } from "../componentes/FormularioRecuperarContrasena";

export function PaginaRecuperarContrasena() {
  const navigate = useNavigate();
  return (
    <PlantillaAutenticacion>
      <FormularioRecuperarContrasena onVolver={() => void navigate(rutas.login, { replace: true })} />
    </PlantillaAutenticacion>
  );
}
