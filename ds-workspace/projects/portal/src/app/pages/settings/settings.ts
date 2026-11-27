import { Component, effect, inject, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { DsTheme, DsThemeMode } from '@cherryapp/ds/core';
import { DsFormField } from '@cherryapp/ds/form-field';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzRadioModule } from 'ng-zorro-antd/radio';

interface SettingsModel {
  mode: DsThemeMode;
  primaryColor: string;
}

@Component({
  selector: 'app-settings',
  imports: [FormField, DsFormField, NzFormModule, NzRadioModule],
  template: `
    <h1>Beállítások</h1>

    <form nz-form nzLayout="vertical">
      <ds-form-field label="Megjelenés" [field]="settings.mode">
        <!-- Az nz-radio-group ControlValueAccessor: a [formField] ezzel is működik -->
        <nz-radio-group [formField]="settings.mode">
          <label nz-radio-button nzValue="light">Világos</label>
          <label nz-radio-button nzValue="dark">Sötét</label>
        </nz-radio-group>
      </ds-form-field>

      <ds-form-field
        label="Márkaszín"
        for="primaryColor"
        hint="Az NG-Zorro komponensek azonnal átszíneződnek."
        [field]="settings.primaryColor"
      >
        <input id="primaryColor" type="color" [formField]="settings.primaryColor" />
      </ds-form-field>
    </form>
  `,
})
export class Settings {
  private readonly theme = inject(DsTheme);

  private readonly model = signal<SettingsModel>({
    mode: this.theme.mode(),
    primaryColor: this.theme.primaryColor(),
  });

  protected readonly settings = form(this.model, (path) => {
    required(path.primaryColor);
  });

  constructor() {
    // Az űrlap értéke azonnal a témába kerül
    effect(() => {
      const { mode, primaryColor } = this.model();
      this.theme.mode.set(mode);
      this.theme.primaryColor.set(primaryColor);
    });
  }
}
