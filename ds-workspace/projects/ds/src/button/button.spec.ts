import { TestBed } from '@angular/core/testing';
import { provideNzIconsTesting } from 'ng-zorro-antd/icon/testing';

import { DsButton } from './button';

describe('DsButton', () => {
  async function setup(inputs: Record<string, unknown> = {}) {
    TestBed.configureTestingModule({ providers: [provideNzIconsTesting()] });
    const fixture = TestBed.createComponent(DsButton);
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    const pressed = vi.fn();
    fixture.componentInstance.pressed.subscribe(pressed);
    await fixture.whenStable();
    const button = (fixture.nativeElement as HTMLElement).querySelector('button')!;
    return { button, pressed };
  }

  it('a változat NG-Zorro osztályra képződik le, kattintásra pressed', async () => {
    const { button, pressed } = await setup({ variant: 'danger' });
    expect(button.classList).toContain('ant-btn-dangerous');
    button.click();
    expect(pressed).toHaveBeenCalledTimes(1);
  });

  it('letiltva nem jelez', async () => {
    const { button, pressed } = await setup({ disabled: true });
    button.click();
    expect(button.disabled).toBe(true);
    expect(pressed).not.toHaveBeenCalled();
  });
});
