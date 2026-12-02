import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LazySelectComponent } from './lazy-select.component';

describe('LazySelectComponent', () => {
  let component: LazySelectComponent;
  let fixture: ComponentFixture<LazySelectComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LazySelectComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(LazySelectComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
