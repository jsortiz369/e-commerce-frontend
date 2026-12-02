import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Translations } from './translations-2';

describe('Translations', () => {
  let component: Translations;
  let fixture: ComponentFixture<Translations>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Translations],
    }).compileComponents();

    fixture = TestBed.createComponent(Translations);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
