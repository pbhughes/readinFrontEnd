import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div *ngIf="toast.toast() as t" id="toast" [class]="t.type">
      {{ t.message }}
    </div>
  `,
})
export class ToastComponent {
  constructor(public toast: ToastService) {}
}
