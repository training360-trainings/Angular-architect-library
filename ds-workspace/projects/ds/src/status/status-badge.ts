import { Component, computed, input } from '@angular/core';

/** Egy gép vagy gyártósor állapota. */
export type DsStatus = 'running' | 'stopped' | 'fault' | 'maintenance';

const LABELS: Record<DsStatus, string> = {
  running: 'Fut',
  stopped: 'Áll',
  fault: 'Hiba',
  maintenance: 'Karbantartás',
};

/**
 * Állapotjelző (Andon-színek) – tisztán megjelenítő komponens.
 *
 * Nincs mögötte NG-Zorro komponens: a színeket a design tokenek adják
 * (`--ds-status-*`), így világos és sötét módban is egységes.
 *
 * @example
 * <ds-status-badge status="fault" />
 */
@Component({
  selector: 'ds-status-badge',
  host: {
    role: 'status',
    '[attr.aria-label]': '"Állapot: " + text()',
    '[attr.data-status]': 'status()',
  },
  template: `<span class="dot" aria-hidden="true"></span>{{ text() }}`,
  styles: `
    :host {
      --_color: var(--ds-status-stopped);
      display: inline-flex;
      align-items: center;
      gap: var(--ds-space-2);
      padding: 2px var(--ds-space-2);
      border-radius: var(--ds-radius);
      border: 1px solid var(--_color);
      color: var(--_color);
      font-weight: 600;
      line-height: 1.6;
      white-space: nowrap;
    }
    :host([data-status='running']) {
      --_color: var(--ds-status-running);
    }
    :host([data-status='fault']) {
      --_color: var(--ds-status-fault);
    }
    :host([data-status='maintenance']) {
      --_color: var(--ds-status-maintenance);
    }
    .dot {
      width: 0.6em;
      height: 0.6em;
      border-radius: 50%;
      background: var(--_color);
    }
    :host([data-status='fault']) .dot {
      animation: ds-pulse 1s ease-in-out infinite;
    }
    @keyframes ds-pulse {
      50% {
        opacity: 0.2;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      :host([data-status='fault']) .dot {
        animation: none;
      }
    }
  `,
})
export class DsStatusBadge {
  readonly status = input.required<DsStatus>();
  /** Saját felirat; alapból a magyar állapotnév. */
  readonly label = input<string>();

  protected readonly text = computed(() => this.label() ?? LABELS[this.status()]);
}
