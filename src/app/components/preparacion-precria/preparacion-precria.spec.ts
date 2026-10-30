import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PreparacionPrecria } from './preparacion-precria';

describe('PreparacionPrecria', () => {
  let component: PreparacionPrecria;
  let fixture: ComponentFixture<PreparacionPrecria>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PreparacionPrecria],
    }).compileComponents();

    fixture = TestBed.createComponent(PreparacionPrecria);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
