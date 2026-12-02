import { Component, input } from '@angular/core';

@Component({
  selector: 'app-summary-card',
  template: '<p><strong>{{ label() }}:</strong> {{ value() }}</p>',
  styles: ['p { margin: 6px 0; font-variant-numeric: tabular-nums; }'],
})
export class SummaryCard {
  label = input.required<string>();
  value = input.required<string>();
}
