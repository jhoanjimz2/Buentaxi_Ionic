export interface RequestCotizacion {
  distanciaRecorrida  :number;
  festivoDomingo      :boolean;
  llamadaApp          :boolean;
  origen              :string;
  destino             :string;
  tiempo              :string;
}
export interface ResponseCotizacion {
  tarifaBase  :number;
  tarifaAprox :number;
  tarifaFija? :boolean;
  recargos    :Recargos;
  origen?: string;
  destino?: string;

  origenLat :number;
  origenLng :number;
  destinoLat :number;
  destinoLng :number;
}
export interface Recargos {
  recargoNocturno?                 :number;
  recargofestivoDomingo?           :number;
  recargollamadaApp?               :number;
  recargoOrigenDestino?            :number;
  valorTrayectoOrigenDestinoRuta?  :string;
  valorTarifaFija?                 :number;
  recargoSalidaTerminal?           :number;
  recargoSalidaAeropuerto?         :number;
}
