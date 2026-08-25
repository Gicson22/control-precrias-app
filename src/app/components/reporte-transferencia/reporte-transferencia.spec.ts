import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReporteTransferencia } from './reporte-transferencia';

describe('ReporteTransferencia', () => {
  let component: ReporteTransferencia;
  let fixture: ComponentFixture<ReporteTransferencia>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReporteTransferencia],
    }).compileComponents();

    fixture = TestBed.createComponent(ReporteTransferencia);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
