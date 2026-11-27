import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideDs } from '@cherryapp/ds/core';
import { provideNzIconsTesting } from 'ng-zorro-antd/icon/testing';

import { Scrap } from './scrap';

describe('Selejtrögzítés', () => {
  async function setup() {
    TestBed.configureTestingModule({
      providers: [
        provideDs(),
        provideNzIconsTesting(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    const fixture = TestBed.createComponent(Scrap);
    // A sorok listáját (httpResource) a teszt szolgálja ki, még a whenStable() előtt
    TestBed.tick();
    TestBed.inject(HttpTestingController)
      .expectOne('data/lines.json')
      .flush([
        { code: 'L02', name: 'Megmunkálás', status: 'running', target: 1, produced: 0, scrap: 0 },
      ]);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    const submit = async () => {
      element.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
      await fixture.whenStable();
    };
    const errors = () =>
      Array.from(element.querySelectorAll('.ant-form-item-explain-error')).map((e) =>
        e.textContent?.trim(),
      );
    return { fixture, element, submit, errors };
  }

  it('üres beküldéskor a kötelező mezőknél magyar hibaüzenet jelenik meg', async () => {
    const { element, submit, errors } = await setup();

    await submit();

    expect(errors()).toHaveLength(6);
    expect(errors()[0]).toBe('Kötelező mező.');
    expect(element.querySelector('nz-result')).toBeNull();
  });

  it('jelzi, ha a lot-szám más sorhoz tartozik, mint a kiválasztott', async () => {
    const { fixture, element, submit, errors } = await setup();

    // Az nz-select helyett közvetlenül a mezőt állítjuk (a Signal Forms modell írható)
    fixture.componentInstance['report'].line().value.set('L02');
    const lot = element.querySelector<HTMLInputElement>('#lotNumber')!;
    lot.value = '03261127014';
    lot.dispatchEvent(new Event('input'));
    await submit();

    expect(errors()).toContain('A lot-szám nem ehhez a sorhoz tartozik (várt sor: L02).');
  });
});
