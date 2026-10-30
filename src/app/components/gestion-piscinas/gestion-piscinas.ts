import { ChangeDetectorRef, Component, OnInit, NgZone, ApplicationRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-gestion-piscinas',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './gestion-piscinas.html',
  styleUrls: ['./gestion-piscinas.css']
})
export class GestionPiscinas implements OnInit {
  piscinas: any[] = [];
  
  // Nuevas variables para el formulario estructurado
  tipoSeleccionado: string = 'PC';
  numeroPiscina: number | null = null;
  nuevasHectareas: number | null = null;

  cargando: boolean = false;
  private apiUrl = 'http://localhost:8080/api/piscinas';

  constructor(
    private http: HttpClient, 
    private cdr: ChangeDetectorRef, 
    private ngZone: NgZone,
    private appRef: ApplicationRef 
  ) {}

  ngOnInit() {
    this.cargarPiscinas();
  }

  cargarPiscinas() {
    this.cargando = true;
    
    this.http.get<any[]>(this.apiUrl).subscribe({
      next: (data) => {
        this.ngZone.run(() => {
          this.piscinas = data;
          this.cargando = false;
          this.cdr.detectChanges();
          this.appRef.tick();
        });
      },
      error: (err) => {
        console.error('ERROR AL LISTAR PISCINAS:', err);
        this.ngZone.run(() => {
          this.cargando = false;
          this.cdr.detectChanges();
          this.appRef.tick();
        });
      }
    });
  }

  guardarPiscina() {
    // Validar que se haya colocado un número de piscina y hectáreas válidas
    if (!this.numeroPiscina || this.numeroPiscina <= 0 || !this.nuevasHectareas || this.nuevasHectareas <= 0) {
      Swal.fire({
        icon: 'warning',
        title: 'Campos incompletos',
        text: 'Ingrese un número de piscina válido y hectáreas mayores a 0.',
        confirmButtonColor: '#3085d6'
      });
      return;
    }

    // Autogeneramos el código uniendo el tipo seleccionado y el número formateado a 3 dígitos (Ej: PC + 001 = PC001)
    const numeroFormateado = String(this.numeroPiscina).padStart(3, '0');
    const codigoGenerado = `${this.tipoSeleccionado}${numeroFormateado}`;

    const body = { codigo: codigoGenerado, hectareas: this.nuevasHectareas };

    this.http.post(this.apiUrl, body).subscribe({
      next: () => {
        // 1. Limpiamos las variables inmediatamente para vaciar los inputs en la UI
        this.ngZone.run(() => {
          this.numeroPiscina = null;
          this.nuevasHectareas = 0;
          this.cargarPiscinas(); // 2. Recargamos la tabla de inmediato
        });

        // 3. Mostramos la alerta de éxito flotante sin bloquear el flujo visual
        Swal.fire({
          icon: 'success',
          title: '¡Registrado!',
          text: `La estructura "${codigoGenerado}" fue registrada correctamente.`,
          timer: 1800,
          showConfirmButton: false
        });
      },
      error: (err) => {
        console.error('Error al guardar:', err);
        
        // Detección de duplicados lanzada por el backend (409 Conflict o 400 Bad Request)
        if (err.status === 409 || err.status === 400 || (err.error && String(err.error).toLowerCase().includes('ya existe'))) {
          Swal.fire({
            icon: 'error',
            title: '¡Código duplicado!',
            text: `La estructura "${codigoGenerado}" ya se encuentra registrada en el sistema.`,
            confirmButtonColor: '#d33'
          });
        } else {
          Swal.fire({
            icon: 'error',
            title: 'Oops...',
            text: 'Hubo un error al guardar el registro.',
          });
        }
      }
    });
  }

  eliminarPiscina(id: number) {
    const piscinaSeleccionada = this.piscinas.find(p => p.id === id);
    const codigoPiscina = piscinaSeleccionada ? piscinaSeleccionada.codigo : 'esta estructura';

    Swal.fire({
      title: '¿ESTÁS SEGURO?',
      text: `Se eliminará la estructura con código "${codigoPiscina}" del sistema.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'SÍ, ELIMINAR',
      cancelButtonText: 'CANCELAR'
    }).then((result) => {
      if (result.isConfirmed) {
        this.ngZone.run(() => {
          this.http.delete(`${this.apiUrl}/${id}`).subscribe({
            next: () => {
              Swal.fire('¡ELIMINADO!', `La estructura "${codigoPiscina}" ha sido borrada.`, 'success');
              this.cargarPiscinas();
            },
            error: (err) => {
              console.error('ERROR AL ELIMINAR:', err);
              if (err.status === 409) {
                Swal.fire('NO SE PUEDE ELIMINAR', err.error, 'error');
              } else {
                Swal.fire('ERROR', 'NO SE PUDO ELIMINAR LA PISCINA.', 'error');
              }
            }
          });
        });
      }
    });
  }
}