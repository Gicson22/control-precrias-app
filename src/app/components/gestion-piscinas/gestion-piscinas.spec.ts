import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GestionPiscinas } from './gestion-piscinas';

describe('GestionPiscinas', () => {
  let component: GestionPiscinas;
  let fixture: ComponentFixture<GestionPiscinas>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GestionPiscinas],
    }).compileComponents();

    fixture = TestBed.createComponent(GestionPiscinas);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
