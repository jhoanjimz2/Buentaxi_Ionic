import { CommonModule }     from '@angular/common';
import { Component, Input } from '@angular/core';
import { IonIcon }          from '@ionic/angular/standalone';

@Component({
  selector: 'card',
  template: '<ng-content></ng-content>',
  styles: [`
    :host {
      display: block;
      margin: 2rem;
      border-radius: 2rem;
      background-color: white;
      padding: 2.5rem 2rem;
      box-shadow: 0 4px 4px rgba(0, 0, 0, 0.25);
    }
  `],
})
export class CardComponent {}


@Component({
  selector: 'card-body',
  template: '<ng-content></ng-content>',
  styles: [`
    :host {
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      gap: 1rem;
    }
  `],
})
export class CardBodyComponent { }





@Component({
  selector: 'item-card-menu',
  template: `
    <div
        class="grid grid-cols-6 w-full"
        [ngClass]="{ 'mb-[1.5rem]': hasMargin }"
      >
      <!-- Icono inicial -->
      <div class="col-span-1 text-[2rem] flex justify-start items-center" *ngIf="startIcon; else emptyStart">
        <ion-icon [name]="startIcon"></ion-icon>
      </div>
      <ng-template #emptyStart>
        <!-- <div class="col-span-1"></div> -->
      </ng-template>

      <!-- Texto -->
      <div class="col-span-4 text-left font-bold text-[1.6rem] flex justify-start items-center">
        <label>{{ label }}</label>
      </div>

      <!-- Icono final -->
      <div class="col-span-1 text-[1.8rem] flex justify-end items-center" *ngIf="endIcon; else emptyEnd">
        <ion-icon [name]="endIcon"></ion-icon>
      </div>
      <ng-template #emptyEnd>
        <!-- <div class="col-span-1"></div> -->
      </ng-template>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
    }
  `],
  imports: [IonIcon, CommonModule]
})
export class ItemCardMenuComponent {
  @Input() startIcon?: string;
  @Input() endIcon?: string;
  @Input() label!: string;
  @Input() hasMargin: boolean = true;
}




@Component({
  selector: 'item-card-menu-center',
  template: `
    <div
        class="grid grid-cols-6 w-full"
        [ngClass]="{ 'mb-[1.5rem]': hasMargin }"
      >
      <div class="col-span-6 font-bold text-[1.6rem] flex justify-center items-center">
        <label>{{ label }}</label>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
    }
  `],
  imports: [CommonModule]
})
export class ItemCardMenuCenterComponent {
  @Input() label!: string;
  @Input() hasMargin: boolean = true;
}
