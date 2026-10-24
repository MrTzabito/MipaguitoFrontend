import logoColor from "./mipaguito-horizontal-color.svg";
import logoOscuro from "./mipaguito-horizontal-fondo-oscuro.svg";
import apiladoColor from "./mipaguito-apilado-color.svg";
import apiladoOscuro from "./mipaguito-apilado-fondo-oscuro.svg";
import isotipo from "./mipaguito-isotipo.svg";
import hola from "./monedita-hola.svg";
import revisando from "./monedita-revisando.svg";
import validado from "./monedita-validado.svg";
import noCuadra from "./monedita-no-cuadra.svg";
import protegido from "./monedita-protegido.svg";

export const LOGOS = { logoColor, logoOscuro, apiladoColor, apiladoOscuro, isotipo };
export const MONEDITA = { hola, revisando, validado, noCuadra, protegido };
export type Animo = keyof typeof MONEDITA;
