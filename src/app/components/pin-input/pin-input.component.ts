import { CommonModule }                    from '@angular/common';
import { Component, EventEmitter, Output, ChangeDetectionStrategy, ChangeDetectorRef, inject } from '@angular/core';
import { FormsModule }                     from '@angular/forms';
import { OnlyNumbersDirective }            from 'src/app/directives/only-numbers.directive';

@Component({
  selector: 'app-pin-input',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pin-input.component.html',
  styleUrls: ['./pin-input.component.scss'],
  imports: [
    FormsModule,
    OnlyNumbersDirective,
    CommonModule
  ]
})
export class PinInputComponent {
  pin: string[] = ['', '', '', '', '', ''];
  digits = Array(6).fill(0);

  private cd = inject(ChangeDetectorRef);

  @Output() codeChanged = new EventEmitter<string>();

  onInput(event: Event, index: number) {
    const input = event.target as HTMLInputElement;
    const value = input.value;

    if (!/^\d$/.test(value)) {
      this.pin[index] = '';
      this.cd.markForCheck();
      return;
    }

    if (value && index < this.pin.length - 1) {
      const nextInput = input.nextElementSibling as HTMLInputElement;
      nextInput?.focus();
    }

    this.emitCode();
  }

  onKeyDown(event: KeyboardEvent, index: number) {
    const input = event.target as HTMLInputElement;

    if (event.key === 'Backspace' && !input.value && index > 0) {
      const prevInput = input.previousElementSibling as HTMLInputElement;
      prevInput?.focus();
    }
  }

  onPaste(event: ClipboardEvent) {
    event.preventDefault();

    const pastedText = event.clipboardData?.getData('text') || '';
    const numbers = pastedText.replace(/\D/g, '').slice(0, 6).split('');

    if (numbers.length > 0) {
      this.pin = Array(6).fill('').map((_, i) => numbers[i] || '');
      this.cd.markForCheck();
      this.emitCode();

      // Enfocar el siguiente campo vacío
      const inputs = Array.from(document.querySelectorAll('input'));
      const firstEmptyIndex = this.pin.findIndex(d => d === '');
      if (firstEmptyIndex !== -1) {
        (inputs[firstEmptyIndex] as HTMLInputElement)?.focus();
      } else {
        (inputs[5] as HTMLInputElement)?.focus();
      }
    }
  }

  private emitCode() {
    const code = this.pin.join('');
    this.codeChanged.emit(code);
  }

  reset() {
    this.pin = ['', '', '', '', '', ''];
    this.cd.markForCheck();
    this.emitCode(); // emite el código vacío
    setTimeout(() => {
      const firstInput = document.querySelector('input');
      firstInput?.focus();
    }, 0);
  }

}
