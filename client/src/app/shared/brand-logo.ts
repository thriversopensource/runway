import { Component } from '@angular/core';

@Component({
  selector: 'app-brand-logo',
  template: `
    <img src="assets/brand/runway-icon-mark-transparent.png" alt="" class="brand-logo-img logo-light-only" />
    <img src="assets/brand/runway-icon-app-tile-dark.png" alt="" class="brand-logo-img logo-dark-only" />
    <span class="brand-wordmark">Runway</span>
  `,
  host: { class: 'brand-lockup' },
})
export class BrandLogo {}
