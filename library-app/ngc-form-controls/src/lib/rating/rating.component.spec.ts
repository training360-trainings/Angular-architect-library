import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RatingComponent } from './rating.component';

describe('RatingComponent', () => {
  let component: RatingComponent;
  let fixture: ComponentFixture<RatingComponent>;

  const stars = (): HTMLButtonElement[] =>
    Array.from(fixture.nativeElement.querySelectorAll('button'));

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RatingComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RatingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders 5 stars by default', () => {
    expect(stars().length).toBe(5);
  });

  it('renders as many stars as the max input', () => {
    fixture.componentRef.setInput('max', 10);
    fixture.detectChanges();
    expect(stars().length).toBe(10);
  });

  it('writeValue() fills the stars up to the value', () => {
    component.writeValue(3);
    fixture.detectChanges();
    expect(stars().filter((s) => s.classList.contains('filled')).length).toBe(
      3
    );
  });

  it('click reports the new value to the form', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);
    stars()[3].click();
    expect(onChange).toHaveBeenCalledWith(4);
  });

  it('does not change when disabled', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);
    component.setDisabledState(true);
    fixture.detectChanges();
    stars()[0].click();
    expect(onChange).not.toHaveBeenCalled();
    expect(component.value).toBe(0);
  });
});
