import { Component, input, output } from '@angular/core';
import { LABELS, type Label } from '../core/models';

@Component({
  selector: 'app-label-picker',
  template: `
    @for (label of allLabels; track label) {
      <button
        type="button"
        class="label-toggle"
        [class]="selected().includes(label) ? 'label-' + label : ''"
        [attr.aria-pressed]="selected().includes(label)"
        (click)="toggle(label)"
      >
        {{ label }}
      </button>
    }
  `,
  host: { class: 'labels-row', role: 'group', 'aria-label': 'Labels' },
})
export class LabelPicker {
  readonly selected = input.required<readonly Label[]>();
  readonly selectedChange = output<Label[]>();
  protected readonly allLabels = LABELS;

  protected toggle(label: Label): void {
    const selected = this.selected();
    this.selectedChange.emit(this.allLabels.filter((l) => (l === label ? !selected.includes(l) : selected.includes(l))));
  }
}
