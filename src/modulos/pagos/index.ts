// API pública del módulo de pagos.
export {
  nombreCortoPagador, pagosDelDia, resumirPagos, totalesPorDia, totalesPorHora, variacionPorcentual, type Pago, type ResumenPagos,
} from "./dominio";
export { ListaPagos, EsqueletoListaPagos } from "./presentacion/componentes/TarjetaPago";
export { usePagos, usePagosDeHoy } from "./presentacion/hooks/usePagos";
export { ProveedorPagosEnVivo, usePagosEnVivo } from "./presentacion/ProveedorPagosEnVivo";
export { PaginaDetallePago } from "./presentacion/paginas/PaginaDetallePago";
export { PaginaPagos } from "./presentacion/paginas/PaginaPagos";
