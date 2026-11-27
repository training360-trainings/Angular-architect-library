import { TestBed } from '@angular/core/testing';
import { provideDs } from '@cherryapp/ds/core';
import { App } from './app';

describe('App', () => {
  it('érvényes lot-számnál és mennyiségnél felveszi a tételt', async () => {
    TestBed.configureTestingModule({ providers: [provideDs()] });
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;

    const type = (id: string, text: string) => {
      const input = element.querySelector<HTMLInputElement>(`#${id}`)!;
      input.value = text;
      input.dispatchEvent(new Event('input'));
    };
    type('lotNumber', '03261127014');
    type('quantity', '24');
    element.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    await fixture.whenStable();

    expect(element.querySelector('.received')?.textContent).toContain('L03-261127-014 – 24 db');
  });
});
