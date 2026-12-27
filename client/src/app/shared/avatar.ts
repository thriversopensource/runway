import { Component, computed, input } from '@angular/core';
import type { User } from '../core/models';

@Component({
  selector: 'app-avatar',
  template: `<span
    class="avatar"
    [class]="'avatar-' + user().avatarColor"
    [class.avatar-sm]="small()"
    [title]="user().name"
    aria-hidden="true"
    >{{ initials() }}</span
  >`,
  host: { style: 'display: inline-flex; flex-shrink: 0' },
})
export class Avatar {
  readonly user = input.required<Pick<User, 'name' | 'avatarColor'>>();
  readonly small = input(false);

  protected readonly initials = computed(() => {
    const words = this.user().name.trim().split(/\s+/);
    const first = words[0] ?? '';
    const last = words.length > 1 ? words[words.length - 1] : '';
    return (last ? first.charAt(0) + last.charAt(0) : first.slice(0, 2)).toUpperCase();
  });
}
