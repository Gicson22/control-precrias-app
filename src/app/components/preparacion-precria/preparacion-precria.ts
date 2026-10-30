import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-preparacion-precria',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule, RouterLink],
  templateUrl: './preparacion-precria.html',
  styleUrls: ['./preparacion-precria.css']
})
export class PreparacionPrecria implements OnInit {
  piscinas: any[] = [];
  piscinaSeleccionadaId: number | null = null;
  animales: number = 5000000;
  resultado: any = null;
  cargando: boolean = false;

  // Campos para el formulario de nueva piscina
  nuevoCodigo: string = '';
  nuevasHectareas: number = 0;

  private apiUrl = 'http://localhost:8080/api';

  constructor(private http: HttpClient, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.cargarPiscinas();
  }

  cargarPiscinas() {
    this.http.get<any[]>(`${this.apiUrl}/piscinas`).subscribe({
      next: (data) => {
        this.piscinas = data;
        if (data.length > 0 && !this.piscinaSeleccionadaId) {
          this.piscinaSeleccionadaId = data[0].id;
        }
        this.cdr.detectChanges();
      },
      error: (err) => console.error('ERROR AL CARGAR PISCINAS:', err)
    });
  }

  calcularInsumos() {
    if (!this.piscinaSeleccionadaId) {
      alert('Por favor selecciona una piscina.');
      return;
    }
    this.cargando = true;
    const url = `${this.apiUrl}/preparacion/calcular?piscinaId=${this.piscinaSeleccionadaId}&animales=${this.animales}`;
    
    this.http.get(url).subscribe({
      next: (data) => {
        this.resultado = data;
        this.cargando = false;
      },
      error: (err) => {
        console.error('Error al calcular:', err);
        alert('Hubo un error al calcular los insumos.');
        this.cargando = false;
      }
    });
  }

}