import { Injectable } from '@angular/core';
import { addIcons }   from 'ionicons';

@Injectable({
  providedIn: 'root'
})
export class CustomIconsServiceService {

  addMyIcons() {
    addIcons({
      'buentaxi-logo':'assets/custom-icons/logo-buentaxi.svg',
      'buentaxi-hand':'assets/custom-icons/hand.svg',
      'buentaxi-clock':'assets/custom-icons/clock.svg',
      'buentaxi-points':'assets/custom-icons/points.svg',
      'buentaxi-dollar':'assets/custom-icons/dollar.svg',
      'buentaxi-loupe':'assets/custom-icons/loupe.svg',
      'buentaxi-logo-whatsapp':'assets/custom-icons/logo-whatsapp.svg',
      'buentaxi-bell':'assets/custom-icons/bell.svg',
      'buentaxi-log-out':'assets/custom-icons/log_out.svg',
      'buentaxi-bar-yellow-tab':'assets/custom-icons/bar-yellow-tab.svg',
      'buentaxi-vector-geoposition':'assets/custom-icons/vector-geoposition.svg',
      'buentaxi-alert':'assets/custom-icons/alert.svg',

      'buentaxi-carrera-minima':'assets/custom-icons/carrera_minima.svg',
      'buentaxi-caida-mts':'assets/custom-icons/caida_mts.svg',
      'buentaxi-caida-seg':'assets/custom-icons/caida_seg.svg',
      'buentaxi-nocturno':'assets/custom-icons/nocturno.svg',
      'buentaxi-dominical':'assets/custom-icons/dominical.svg',
      'buentaxi-terminal':'assets/custom-icons/terminal.svg',
      'buentaxi-aeropuerto':'assets/custom-icons/aeropuerto.svg',
      'buentaxi-moteles':'assets/custom-icons/moteles.svg',
      'buentaxi-llamada':'assets/custom-icons/llamada.svg',
      'buentaxi-hora-contratada':'assets/custom-icons/hora_contratada.svg',

      'buentaxi-banderazo':'assets/custom-icons/banderazo.svg',
      'buentaxi-car-black':'assets/custom-icons/car_black.svg',

      'buentaxi-star':'assets/custom-icons/star.svg',
      'buentaxi-star-light':'assets/custom-icons/star_light.svg',
      'buentaxi-star-white':'assets/custom-icons/star_white.svg',

      'buentaxi-idioma':'assets/custom-icons/languaje.svg',
      'buentaxi-person':'assets/custom-icons/person.svg',
      'buentaxi-preguntas-respuestas':'assets/custom-icons/preguntas_respuestas.svg',
      'buentaxi-terminos-condiciones':'assets/custom-icons/terminos_condiciones.svg',
      'buentaxi-arrow-right':'assets/custom-icons/arrow_right.svg',

      'buentaxi-shared':'assets/custom-icons/shared.svg',
      'buentaxi-like':'assets/custom-icons/like.svg',
      'buentaxi-like-active':'assets/custom-icons/like-active.svg',
      'buentaxi-dislike':'assets/custom-icons/dislike.svg',
      'buentaxi-dislike-active':'assets/custom-icons/dislike-active.svg',

      'buentaxi-france':'assets/custom-icons/france.svg',
      'buentaxi-spain':'assets/custom-icons/spain.svg',
      'buentaxi-english':'assets/custom-icons/english.svg',

      'buentaxi-cotizar':'assets/custom-icons/cotizar.svg',
      'buentaxi-share-about':'assets/custom-icons/share_about.svg',

      'buentaxi-origen':'assets/custom-icons/origen.svg',
      'buentaxi-destino':'assets/custom-icons/destino.svg',
      'buentaxi-maker-origen':'assets/custom-icons/morigen.svg',
      'buentaxi-maker-destino':'assets/custom-icons/mdestino.svg',

      'buentaxi-check-true':'assets/custom-icons/check_true.svg',
      'buentaxi-check-false':'assets/custom-icons/check_false.svg',

      'buentaxi-placeholder-image':'assets/custom-icons/placeholder_image.svg',

      'buentaxi-camera':'assets/custom-icons/camera.svg',

      'buentaxi-filter-by':'assets/custom-icons/filter-by.svg',

      'buentaxi-alert-triangle':'assets/custom-icons/alert_triangle.svg',
      'buentaxi-more-vertical':'assets/custom-icons/more_vertical.svg',

      'buentaxi-generate-money':'assets/custom-icons/generate-money.svg',

      'buentaxi-rewarded-effort':'assets/custom-icons/rewarded-effort.svg',
      'buentaxi-receive-ride':'assets/custom-icons/receive-ride.svg',
    });
  }
}
