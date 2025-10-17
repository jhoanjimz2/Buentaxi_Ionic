import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'removeLocation',
  standalone: true
})
export class RemoveLocationPipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    if (!value) {
      return '';
    }

    // Elimina la cadena específica
    return value.replace(', Santa Marta, Magdalena, Colombia', '').trim();
  }
}
