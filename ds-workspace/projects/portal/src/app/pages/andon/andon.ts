import { DecimalPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { DsButton } from '@cherryapp/ds/button';
import { LineDirectory, ProductionLineStatus } from '@cherryapp/ds/lines';
import { DsStatusBadge } from '@cherryapp/ds/status';
import { NzAlertModule } from 'ng-zorro-antd/alert';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzProgressModule } from 'ng-zorro-antd/progress';

@Component({
  selector: 'app-andon',
  imports: [DecimalPipe, DsButton, DsStatusBadge, NzAlertModule, NzCardModule, NzProgressModule],
  template: `
    <div class="toolbar">
      <h1>Andon tábla</h1>
      <ds-button
        variant="secondary"
        icon="reload"
        [loading]="lines.loading()"
        (pressed)="lines.reload()"
      >
        Frissítés
      </ds-button>
    </div>

    @if (lines.error()) {
      <nz-alert nzType="error" nzShowIcon nzMessage="A sorok állapota nem tölthető be." />
    }

    <div class="board">
      @for (line of lines.lines(); track line.code) {
        <nz-card [nzTitle]="line.code + ' – ' + line.name" [nzExtra]="badge">
          <ng-template #badge><ds-status-badge [status]="line.status" /></ng-template>

          <nz-progress
            [nzPercent]="completion(line)"
            [nzStatus]="line.status === 'fault' ? 'exception' : 'normal'"
          />
          <dl>
            <dt>Legyártva</dt>
            <dd>{{ line.produced | number }} / {{ line.target | number }} db</dd>
            <dt>Selejt</dt>
            <dd>{{ line.scrap }} db ({{ scrapRate(line) | number: '1.1-1' }}%)</dd>
          </dl>
        </nz-card>
      } @empty {
        @if (!lines.loading()) {
          <p>Nincs megjeleníthető sor.</p>
        }
      }
    </div>
  `,
  styles: `
    .toolbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .board {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
      gap: var(--ds-space-3);
    }
    dl {
      display: grid;
      grid-template-columns: auto 1fr;
      gap: var(--ds-space-1) var(--ds-space-3);
      margin: var(--ds-space-3) 0 0;
    }
    dt {
      color: var(--ds-color-text-muted);
    }
    dd {
      margin: 0;
      text-align: right;
    }
  `,
})
export class Andon {
  protected readonly lines = inject(LineDirectory);

  constructor() {
    // A csarnoki kijelzőn magától frissül; az oldal elhagyásakor leáll
    this.lines.autoRefresh();
  }

  protected completion(line: ProductionLineStatus): number {
    return line.target ? Math.round((line.produced / line.target) * 100) : 0;
  }

  protected scrapRate(line: ProductionLineStatus): number {
    return line.produced ? (line.scrap / line.produced) * 100 : 0;
  }
}
