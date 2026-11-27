import { Component, signal } from '@angular/core';
import { DsButton } from '@cherryapp/ds/button';

@Component({
  selector: 'app-home',
  imports: [DsButton],
  template: `
    <h1>Gyártósor portál</h1>
    <p>
      Egy kitalált gyár üzemi alkalmazása: sorok állapota, selejtrögzítés, műszakátadás. A
      <code>&#64;cherryapp/ds</code> design system library-t használja, a menüpontok a tanfolyam
      lépéseivel együtt bővülnek.
    </p>

    <h2>Gombok</h2>
    <div class="row">
      <ds-button (pressed)="starts.set(starts() + 1)">Sor indítása</ds-button>
      <ds-button variant="secondary">Szünet</ds-button>
      <ds-button variant="danger">Vészleállítás</ds-button>
      <ds-button variant="link">Súgó</ds-button>
      <ds-button [disabled]="true">Letiltva</ds-button>
    </div>
    <p>Indítások száma: {{ starts() }}</p>
  `,
  styles: `
    .row {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }
  `,
})
export class Home {
  protected readonly starts = signal(0);
}
