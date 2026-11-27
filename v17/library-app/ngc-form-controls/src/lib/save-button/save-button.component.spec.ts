import { ComponentFixture, TestBed } from '@angular/core/testing';
import { faCheck } from '@fortawesome/free-solid-svg-icons';
import { SaveButtonComponent } from './save-button.component';

describe('SaveButtonComponent', () => {
  let component: SaveButtonComponent;
  let fixture: ComponentFixture<SaveButtonComponent>;

  const button = (): HTMLButtonElement =>
    fixture.nativeElement.querySelector('button');

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SaveButtonComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SaveButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders the default label, icon and variant', () => {
    expect(button().textContent).toContain('Save');
    expect(button().classList).toContain('btn-success');
    expect(button().type).toBe('button');
    expect(button().querySelector('svg[data-icon="floppy-disk"]')).toBeTruthy();
  });

  it('applies the inputs', () => {
    fixture.componentRef.setInput('label', 'Send');
    fixture.componentRef.setInput('variant', 'primary');
    fixture.componentRef.setInput('icon', faCheck);
    fixture.componentRef.setInput('type', 'submit');
    fixture.detectChanges();

    expect(button().textContent).toContain('Send');
    expect(button().classList).toContain('btn-primary');
    expect(button().type).toBe('submit');
    expect(button().querySelector('svg[data-icon="check"]')).toBeTruthy();
  });

  it('emits save on click', () => {
    const spy = jest.fn();
    component.save.subscribe(spy);
    button().click();
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('does not emit when disabled', () => {
    const spy = jest.fn();
    component.save.subscribe(spy);
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    button().click();
    expect(button().disabled).toBe(true);
    expect(spy).not.toHaveBeenCalled();
  });
});
