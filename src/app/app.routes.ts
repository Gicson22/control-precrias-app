import { Routes } from '@angular/router';
import { Dashboard } from './components/dashboard/dashboard';
import { ReporteTransferencia } from './components/reporte-transferencia/reporte-transferencia';
import { PreparacionPrecria } from './components/preparacion-precria/preparacion-precria';
import { GestionPiscinas } from './components/gestion-piscinas/gestion-piscinas';

export const routes: Routes = [
  { path: '', component: Dashboard },
  { path: 'transferencias', component: ReporteTransferencia },
  { path: 'preparacion', component: PreparacionPrecria },
  { path: 'piscinas', component: GestionPiscinas },
  { path: '**', redirectTo: '' }
];