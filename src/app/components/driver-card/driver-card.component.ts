import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { ProfileDriver }                          from 'src/app/interfaces/qualify';
import { TypeActionDriver }                       from 'src/app/interfaces/type-action';
import { environment }                            from 'src/environments/environment';
import { CardBodyComponent, CardComponent }       from '../card/card.component';
import { CommonModule }                           from '@angular/common';
import { IonIcon }                                from '@ionic/angular/standalone';

@Component({
  selector: 'app-driver-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './driver-card.component.html',
  styleUrls: ['./driver-card.component.scss'],
  imports: [
    CardComponent,
    CardBodyComponent,
    CommonModule,
    IonIcon
  ]
})
export class DriverCardComponent {
  @Output() action: EventEmitter<TypeActionDriver> = new EventEmitter<TypeActionDriver>();
  @Input() driver: ProfileDriver = {} as ProfileDriver;
  @Input() buttons: boolean = true;

  img: string = environment.apiImg;
  TypeActionDriver = TypeActionDriver;
  isLoading = true;
  hasError = false;

  /**
   * Emite la acción del botón seleccionado
   * @param type Tipo de acción (Like, Dislike, Share)
   */
  reaction(type: TypeActionDriver): void {
    this.action.emit(type);
  }

  /**
   * Maneja la carga exitosa de la imagen
   */
  onImageLoad(): void {
    this.isLoading = false;
    this.hasError = false;
  }

  /**
   * Maneja el error al cargar la imagen
   * @param event Evento de error
   */
  onImageError(event: Event): void {
    this.hasError = true;
    this.isLoading = false;
    console.warn('Error al cargar imagen del conductor:', this.driver.nombres, this.driver.apellidos);
  }

  /**
   * Obtiene el nombre completo del conductor
   */
  get fullName(): string {
    return `${this.driver.nombres || ''} ${this.driver.apellidos || ''}`.trim();
  }

  /**
   * Obtiene el estado de la tarjeta de control con formato
   */
  get cardStatus(): { text: string; isValid: boolean } {
    return {
      text: this.driver.refrendo > 0 ? 'Vigente' : 'Vencida',
      isValid: this.driver.refrendo > 0
    };
  }

  /**
   * Formatea el número de likes para mostrar
   */
  get formattedLikes(): string {
    const likes = this.driver.positivos || 0;
    if (likes >= 1000000) {
      return (likes / 1000000).toFixed(1) + 'M';
    } else if (likes >= 1000) {
      return (likes / 1000).toFixed(1) + 'K';
    }
    return likes.toString();
  }

  /**
   * Formatea el número de dislikes para mostrar
   */
  get formattedDislikes(): string {
    const dislikes = this.driver.negativos || 0;
    if (dislikes >= 1000000) {
      return (dislikes / 1000000).toFixed(1) + 'M';
    } else if (dislikes >= 1000) {
      return (dislikes / 1000).toFixed(1) + 'K';
    }
    return dislikes.toString();
  }

  /**
   * Verifica si el usuario ya dio like a este conductor
   */
  get userHasLiked(): boolean {
    return this.driver.GoodComment === 1;
  }

  /**
   * Verifica si el usuario ya dio dislike a este conductor
   */
  get userHasDisliked(): boolean {
    return this.driver.BadComment === 1;
  }

  /**
   * Verifica si se debe mostrar el contador de likes
   */
  get shouldShowLikes(): boolean {
    return this.driver.positivos > 0;
  }

  /**
   * Verifica si se debe mostrar el contador de dislikes
   */
  get shouldShowDislikes(): boolean {
    return this.driver.negativos > 0;
  }

  /**
   * Obtiene información sobre las recomendaciones del conductor
   */
  get recommendationInfo(): { hasRecommendations: boolean; count: number } {
    return {
      hasRecommendations: this.driver.tiene_recomendacion,
      count: this.driver.recomendaciones || 0
    };
  }

  /**
   * Formatea la fecha de la última refrendación
   */
  get lastRefrendationDate(): string {
    if (!this.driver.ultimaRefrendacion) return 'No disponible';

    const date = new Date(this.driver.ultimaRefrendacion);
    return date.toLocaleDateString('es-CO', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  /**
   * Obtiene información del vehículo formateada
   */
  get vehicleInfo(): string {
    const marca = this.driver.marca || '';
    const modelo = this.driver.modelo || '';
    return `${marca} ${modelo}`.trim() || 'No disponible';
  }
}
