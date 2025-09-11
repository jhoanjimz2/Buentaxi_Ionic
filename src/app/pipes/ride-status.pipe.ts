// ride-status.pipe.ts
import { Pipe, PipeTransform } from '@angular/core';

interface RideStatusConfig {
  text: string;
  classes: string;
}

@Pipe({
  name: 'rideStatus',
  pure: true
})
export class RideStatusPipe implements PipeTransform {
  private readonly statusConfig: { [key: string]: RideStatusConfig } = {
    'CANCELED': { text: 'Cancelada', classes: 'bg-black !text-white' },
    'ACCEPTED': { text: 'En curso', classes: 'bg-[#FFF25C] !text-black' },
    'ARRIVED': { text: 'En curso', classes: 'bg-[#FFF25C] !text-black' },
    'STARTED': { text: 'En curso', classes: 'bg-[#FFF25C] !text-black' },
    'COMPLETED': { text: 'Completada', classes: 'bg-green-500 !text-black' },
    'ABANDONED': { text: 'Abandonada', classes: 'bg-red-500 !text-white' }
  };

  transform(status: string, type: 'text' | 'classes'): string {
    const config = this.statusConfig[status];
    if (!config) return status;

    return type === 'text' ? config.text : config.classes;
  }
}
