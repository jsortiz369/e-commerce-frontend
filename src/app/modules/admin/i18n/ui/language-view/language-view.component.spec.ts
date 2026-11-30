import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LanguageViewComponent } from './language-view.component';

describe('LanguageViewComponent', () => {
  let component: LanguageViewComponent;
  let fixture: ComponentFixture<LanguageViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LanguageViewComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(LanguageViewComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
