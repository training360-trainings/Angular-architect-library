import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CountrySelectorComponent } from './country-selector.component';

describe('CountrySelectorComponent', () => {
  let component: CountrySelectorComponent;
  let fixture: ComponentFixture<CountrySelectorComponent>;

  const buttons = (): HTMLButtonElement[] =>
    Array.from(fixture.nativeElement.querySelectorAll('button'));

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CountrySelectorComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CountrySelectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('writeValue() marks the matching button as selected', () => {
    component.writeValue('US');
    fixture.detectChanges();
    const selected = buttons().filter((b) => b.classList.contains('selected'));
    expect(selected.length).toBe(1);
    expect(selected[0].getAttribute('aria-checked')).toBe('true');
    expect(selected[0].textContent).toContain('USA');
  });

  it('click calls the registered onChange and onTouched callbacks', () => {
    const onChange = jest.fn();
    const onTouched = jest.fn();
    component.registerOnChange(onChange);
    component.registerOnTouched(onTouched);

    buttons()[0].click();

    expect(onChange).toHaveBeenCalledWith('HU');
    expect(onTouched).toHaveBeenCalled();
  });

  it('works without a form control (no callbacks registered)', () => {
    expect(() => buttons()[1].click()).not.toThrow();
    expect(component.selected).toBe('US');
  });

  it('setDisabledState(true) disables every button', () => {
    component.setDisabledState(true);
    fixture.detectChanges();
    expect(buttons().every((b) => b.disabled)).toBe(true);
  });
});
