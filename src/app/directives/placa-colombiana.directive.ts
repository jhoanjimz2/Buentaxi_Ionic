import { Directive, ElementRef, HostListener, inject } from '@angular/core';
import { NgControl }                                   from '@angular/forms';

@Directive({
  selector: '[appPlacaColombiana]'
})
export class PlacaColombianaDirective {
  private el = inject(ElementRef)
  private control = inject(NgControl)

  @HostListener('input', ['$event'])
  onInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    let rawValue = input.value.toUpperCase();

    let cleanValue = '';
    let letters = 0;
    let numbers = 0;

    // Recorremos carácter por carácter para construir un valor válido
    for (let i = 0; i < rawValue.length && (letters < 3 || numbers < 3); i++) {
      const char = rawValue[i];

      if (letters < 3 && /[A-Z]/.test(char)) {
        cleanValue += char;
        letters++;
      } else if (letters >= 3 && numbers < 3 && /[0-9]/.test(char)) {
        cleanValue += char;
        numbers++;
      }
      // Si no cumple, se omite el carácter
    }

    input.value = cleanValue;
    this.control.control?.setValue(cleanValue, { emitEvent: false });
  }

  @HostListener('blur')
  onBlur(): void {
    const value = this.el.nativeElement.value;
    const isValid = /^[A-Z]{3}[0-9]{3}$/.test(value);
    if (!isValid) {
      this.el.nativeElement.classList.add('is-invalid');
    } else {
      this.el.nativeElement.classList.remove('is-invalid');
    }
  }
}
