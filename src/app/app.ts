import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ReporteTransferencia } from './components/reporte-transferencia/reporte-transferencia';

@Component({
  imports: [ReporteTransferencia],
  selector: 'app-root',
  standalone: true,
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('transferencia-omarsa-app');
}
