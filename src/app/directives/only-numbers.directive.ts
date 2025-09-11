// only-numbers.directive.ts
import { Directive, HostListener, inject } from '@angular/core';
import { NgControl }                       from '@angular/forms';

@Directive({
  selector: '[appOnlyNumbers]'
})
export class OnlyNumbersDirective {

  private control = inject(NgControl)

  @HostListener('input', ['$event'])
  onInput(event: Event) {
    const input = event.target as HTMLInputElement;
    const cleaned = input.value.replace(/[^0-9]/g, '');
    if (input.value !== cleaned) {
      input.value = cleaned;
      this.control.control?.setValue(cleaned);
    }
  }

  @HostListener('keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {
    const allowedKeys = [
      'Backspace', 'Tab', 'ArrowLeft', 'ArrowRight', 'Delete', 'Enter'
    ];

    if (
      !allowedKeys.includes(event.key) &&
      !/^\d$/.test(event.key)
    ) {
      event.preventDefault();
    }
  }
}
