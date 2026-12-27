import { Component, input } from '@angular/core';
import type { Label, Priority, Role } from '../core/models';

@Component({
  selector: 'app-priority-pill',
  template: `<span class="prio-pill" [class]="'prio-' + priority()">{{ priority() }}</span>`,
  host: { style: 'display: inline-flex' },
})
export class PriorityPill {
  readonly priority = input.required<Priority>();
}

@Component({
  selector: 'app-label-pills',
  template: `
    @for (label of labels(); track label) {
      <span class="label-pill" [class]="'label-' + label">{{ label }}</span>
    }
  `,
  host: { class: 'labels-row' },
})
export class LabelPills {
  readonly labels = input.required<readonly Label[]>();
}

@Component({
  selector: 'app-role-badge',
  template: `<span class="role-badge" [class]="'role-' + role()">{{ role() }}</span>`,
})
export class RoleBadge {
  readonly role = input.required<Role>();
}
