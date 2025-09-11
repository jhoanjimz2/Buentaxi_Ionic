export interface ProfileDriver {
  jornada:               string;
  fechaActual:           Date;
  GoodComment:           number | null;
  BadComment:            number | null;
  negativos:             number;
  positivos:             number;
  recomendaciones:       number;
  id:                    number;
  nombres:               string;
  apellidos:             string;
  fechaTarjetaOperacion: string;
  modelo:                string;
  placa:                 string;
  marca:                 string;
  fotoURL:               string;
  idVinculacion:         number;
  razonSocial:           string;
  ultimaRefrendacion:    Date;
  refrendo:              number;
  tiene_recomendacion:   boolean
}

export interface CommentQualify {
  id:                    string;
  comentario:            string;
  tipo:                  string;
}


export interface Qualification {
  recomienda:             number;
  buenServicio:           number;
  idDispositivo:          string;
  idVinculacion:          number;
  correo:                 string;
  puntaje?:                number | null;
  nombre:                 string;
  telefono:               string;
  idComentariosVehiculo:  number[];
  idComentariosConductor: number[];
}


export interface NotRecommend {
  idDispositivo: string;
  idComentario:  string;
  idVinculacion: number;
  comentario:    string;
}
