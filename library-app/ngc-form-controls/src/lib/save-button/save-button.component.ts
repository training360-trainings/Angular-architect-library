import { Component, input, output } from '@angular/core';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { faFloppyDisk } from '@fortawesome/free-solid-svg-icons';

export type ButtonVariant = 'primary' | 'secondary' | 'success' | 'danger';

@Component({
  selector: 'ngc-save-button',
  standalone: true,
  imports: [FaIconComponent],
  templateUrl: './save-button.component.html',
  styleUrl: './save-button.component.css',
})
export class SaveButtonComponent {
  /** Text of the button. */
  label = input('Save');
  /** Font Awesome icon (tree-shakable: only the imported icons get into the bundle). */
  icon = input<IconDefinition>(faFloppyDisk);
  /** Bootstrap colour variant. */
  variant = input<ButtonVariant>('success');
  /** 'submit' inside a form triggers ngSubmit. */
  type = input<'button' | 'submit'>('button');
  disabled = input(false);

  /** Emitted on click (not emitted when disabled). */
  save = output<void>();

  onClick(): void {
    if (!this.disabled()) {
      this.save.emit();
    }
  }
}
