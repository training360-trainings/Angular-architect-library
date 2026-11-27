import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
    }).compileComponents();
  });

  it('should render title', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain(
      'ngc-form-controls demo'
    );
  });

  it(`should have as title 'library-app'`, () => {
    const fixture = TestBed.createComponent(AppComponent);
    expect(fixture.componentInstance.title).toEqual('library-app');
  });

  it('library controls update the form value', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const stars = fixture.nativeElement.querySelectorAll('ngc-rating button');
    (stars[4] as HTMLButtonElement).click();
    expect(fixture.componentInstance.form.value.rating).toBe(5);
  });

  it('save button submits the form', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector(
      'ngc-save-button button'
    ) as HTMLButtonElement;
    button.click();
    expect(fixture.componentInstance.saved).toEqual({
      country: 'HU',
      rating: 3,
    });
  });
});
