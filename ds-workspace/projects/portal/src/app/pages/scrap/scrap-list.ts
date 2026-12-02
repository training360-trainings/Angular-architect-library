import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { NzTableModule } from 'ng-zorro-antd/table';

import { DEFECT_CODES } from '../../data/production';
import type { ScrapReport } from './scrap';

/** Egy rögzített selejt, a rögzítés idejével. */
export interface ScrapEntry extends ScrapReport {
  recordedAt: Date;
}

const LABELS = new Map(DEFECT_CODES.map((d) => [d.code, d.label]));

/**
 * A mai rögzítések listája és összesítése.
 *
 * Csak megjelenít: az adatot inputként kapja, az összesítések `computed` signalok,
 * így minden új rögzítésnél maguktól frissülnek.
 */
@Component({
  selector: 'app-scrap-list',
  imports: [DatePipe, DecimalPipe, NzTableModule],
  template: `
    <h2>Mai rögzítések</h2>
    <nz-table
      #table
      nzSize="small"
      [nzData]="entries()"
      [nzShowPagination]="false"
      nzNoResult="Még nincs rögzítés."
    >
      <thead>
        <tr>
          <th>Idő</th>
          <th>Sor</th>
          <th>Lot-szám</th>
          <th>Hibakód</th>
          <th nzAlign="right">Darab</th>
        </tr>
      </thead>
      <tbody>
        @for (entry of table.data; track $index) {
          <tr>
            <td>{{ entry.recordedAt | date: 'HH:mm' }}</td>
            <td>{{ entry.line }}</td>
            <td>{{ entry.lotNumber }}</td>
            <td>{{ label(entry.defectCode) }}</td>
            <td nzAlign="right">{{ entry.quantity | number }}</td>
          </tr>
        }
      </tbody>
    </nz-table>

    @if (entries().length) {
      <p class="summary">
        Összesen: <strong>{{ total() | number }} db</strong>
        @for (row of byDefect(); track row.code) {
          · {{ label(row.code) }}: {{ row.quantity | number }} db
        }
      </p>
    }
  `,
  styles: `
    .summary {
      margin-top: var(--ds-space-2);
      color: var(--ds-color-text-muted);
    }
  `,
})
export class ScrapList {
  readonly entries = input.required<readonly ScrapEntry[]>();

  /** Összes selejt darabszám. */
  protected readonly total = computed(() =>
    this.entries().reduce((sum, entry) => sum + (entry.quantity ?? 0), 0),
  );

  /** Darabszám hibakódonként, a leggyakoribb elöl. */
  protected readonly byDefect = computed(() => {
    const sums = new Map<string, number>();
    for (const entry of this.entries()) {
      sums.set(entry.defectCode, (sums.get(entry.defectCode) ?? 0) + (entry.quantity ?? 0));
    }
    return [...sums.entries()]
      .map(([code, quantity]) => ({ code, quantity }))
      .sort((a, b) => b.quantity - a.quantity);
  });

  protected label(code: string): string {
    return LABELS.get(code) ?? code;
  }
}
