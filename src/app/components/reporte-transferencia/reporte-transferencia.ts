import { Component, inject, ChangeDetectorRef, OnInit, ElementRef, ViewChild, signal, DOCUMENT, PLATFORM_ID } from '@angular/core';
import { TransferenciaService, ReporteArchivado } from '../../services/transferencia.service';
import { CommonModule, DecimalPipe, PercentPipe } from '@angular/common';
import { isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import Swal from 'sweetalert2';

@Component({
  imports: [CommonModule, DecimalPipe, PercentPipe, FormsModule],
  selector: 'app-reporte-transferencia',
  styleUrl: './reporte-transferencia.css',
  templateUrl: './reporte-transferencia.html',
})
export class ReporteTransferencia implements OnInit {
  public service = inject(TransferenciaService);
  private cdr = inject(ChangeDetectorRef);
  @ViewChild('inputBalde') inputBalde!: ElementRef<HTMLInputElement>;
  @ViewChild('scrollBaldes') scrollBaldes!: ElementRef<HTMLDivElement>;
  private document = inject(DOCUMENT);
  private platformId = inject(PLATFORM_ID);

  // Configuración inicial
  public responsable: string = '';
  public piscinaOrigen: string = '';
  public piscinaDestino: string = '';
  public hectareasPD: number | null = null;
  public densidadSiembra: number | null = null;
  public corteBase: number = 200;

  // Parámetros de Muestreo en Vivo
  oxigenoPrecria: number | null = null;
  tempPrecria: number | null = null;
  oxigenoPiscina: number | null = null;
  tempPiscina: number | null = null;

  dureza: number | null = null;
  flacidez: number | null = null;
  muda: number | null = null;
  distanciaMts: number | null = null;

  // Control del Modal de Historial
  public mostrarModalHistorial: boolean = false;

  // Formulario de pesaje
  public pesoBaldeBruto: number | null = null;
  public pesoGrams: number | null = null;
  public cantAnimMuestra: number | null = null;

  public get sesionIniciada(): boolean {
    return this.service.sesionIniciada();
  }

  // 1. Estado actual manejado con Signal (para resolver estadoActual())
  public estadoActual = signal<'EN_PROCESO' | 'PARALIZADA_MUDA' | 'PARALIZADA_MAREA' | 'LIQUIDADA'>('EN_PROCESO');

  // 2. Nuevos campos para la siembra en la precría
  // public cantidadRealSembrada: number | null = null;
  // public cantidadFacturada: number | null = null;

  // 3. Método para cambiar el estado (resuelve TS2339: cambiarEstado)
  public cambiarEstado(nuevoEstado: any): void {
    this.estadoActual.set(nuevoEstado);
  }

  // 4. Método para formatear el texto del estado (resuelve TS2554: getTextoEstado)
  public getTextoEstado(estado?: string): string {
    const estadoEvaluar = estado || this.estadoActual();
    
    switch (estadoEvaluar) {
      case 'EN_PROCESO':
        return '🟢 EN PROCESO';
      case 'PARALIZADA_MUDA':
        return '🟠 PARALIZADA X MUDA';
      case 'PARALIZADA_MAREA':
        return '🔵 PARALIZADA X MAREA';
      case 'LIQUIDADA':
        return '🔴 LIQUIDADA';
      default:
        return '🟢 EN PROCESO';
    }
  }

  ngOnInit(): void {
    this.irArriba();
    if (this.service.tieneSesionGuardada() && !this.sesionIniciada) {
      Swal.fire({
        title: '¡Transferencia detectada!',
        text: 'Existe un registro previo sin finalizar. ¿Deseas continuar con la transferencia anterior o iniciar un nuevo lote?',
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#2b6cb0',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Continuar Reporte',
        cancelButtonText: 'Iniciar Nuevo',
        allowOutsideClick: false,
        focusConfirm: false
      }).then((result) => {
        if (result.isConfirmed) {
          this.service.cargarEstadoGuardado();
          this.sincronizarInputsDesdeHeader();
          Swal.fire({
            title: 'Reporte Reanudado',
            text: 'Se han cargado los datos pendientes de la sesión.',
            icon: 'success',
            timer: 1500,
            showConfirmButton: false
          });
        } else {
          this.service.finalizarTransferencia();
          this.limpiarFormularioLocal();
        }
        this.cdr.detectChanges();
        setTimeout(() => this.irArriba(), 50);
      });
    } else if (this.sesionIniciada) {
      this.sincronizarInputsDesdeHeader();
      setTimeout(() => this.irArriba(), 50);
    }
  }

  private irArriba(): void {
    // Solo se ejecuta si estamos corriendo en el navegador (cliente)
    if (isPlatformBrowser(this.platformId)) {
      window.scrollTo({ top: 0, behavior: 'instant' });

      if (this.document.documentElement) {
        this.document.documentElement.scrollTop = 0;
      }
      if (this.document.body) {
        this.document.body.scrollTop = 0;
      }
    }
  }

  private sincronizarInputsDesdeHeader() {
    const h = this.service.header();
    this.responsable = h.responsable;
    this.piscinaOrigen = h.piscinaOrigen;
    this.piscinaDestino = h.piscinaDestino;
    this.hectareasPD = h.hectareasPD;
    this.densidadSiembra = h.densidadSiembra;
    this.corteBase = h.corteBase;
    this.oxigenoPrecria = h.oxigenoPrecria ?? null;
    this.tempPrecria = h.tempPrecria ?? null;
    this.oxigenoPiscina = h.oxigenoPiscina ?? null;
    this.tempPiscina = h.tempPiscina ?? null;
    this.dureza = h.dureza ?? null;
    this.muda = h.muda ?? null;
    this.distanciaMts = h.distanciaMts ?? null;
  }

  private limpiarFormularioLocal() {
    this.responsable = '';
    this.piscinaOrigen = '';
    this.piscinaDestino = '';
    this.hectareasPD = null;
    this.densidadSiembra = null;
    this.corteBase = 200;
    this.oxigenoPrecria = null;
    this.tempPrecria = null;
    this.oxigenoPiscina = null;
    this.tempPiscina = null;
    this.dureza = null;
    this.muda = null;
    this.distanciaMts = null;
  }

  public abrirHistorial() {
    this.mostrarModalHistorial = true;
  }

  public cerrarHistorial() {
    this.mostrarModalHistorial = false;
  }

  public eliminarHistorialItem(item: ReporteArchivado) {
    Swal.fire({
      title: '¿Eliminar registro?',
      text: `Se eliminará el reporte de ${item.header.piscinaOrigen} ➔ ${item.header.piscinaDestino} (${item.fechaCierre}).`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.service.eliminarRegistroHistorial(item.id);
        Swal.fire('Eliminado', 'El registro fue quitado del historial.', 'success');
      }
    });
  }

  public iniciarRegistro() {
    if (!this.piscinaOrigen || !this.piscinaDestino || !this.hectareasPD || !this.densidadSiembra) {
      Swal.fire('Campos Incompletos', 'Complete los campos obligatorios de la piscina.', 'warning');
      return;
    }

    this.service.iniciarSesion({
      responsable: this.responsable,
      piscinaOrigen: this.piscinaOrigen,
      piscinaDestino: this.piscinaDestino,
      hectareasPD: Number(this.hectareasPD),
      densidadSiembra: Number(this.densidadSiembra),
      corteBase: Number(this.corteBase),
      oxigenoPrecria: this.oxigenoPrecria,
      tempPrecria: this.tempPrecria,
      oxigenoPiscina: this.oxigenoPiscina,
      tempPiscina: this.tempPiscina,
      dureza: this.dureza,
      muda: this.muda,
      distanciaMts: this.distanciaMts
    });
    this.cdr.detectChanges();
    setTimeout(() => {
      this.irArriba();
    }, 50);
  }

  public guardarParametrosMuestreo() {
    this.service.header.update(h => ({
      ...h,
      oxigenoPrecria: this.oxigenoPrecria,
      tempPrecria: this.tempPrecria,
      oxigenoPiscina: this.oxigenoPiscina,
      tempPiscina: this.tempPiscina,
      dureza: this.dureza,
      flacidez: this.flacidezCalculada,
      muda: this.muda,
      distanciaMts: this.distanciaMts
    }));
  }

  public sumarBalde() {
    if (this.pesoBaldeBruto === null || this.pesoBaldeBruto === undefined) return;
    const peso = Number(this.pesoBaldeBruto);
    if (isNaN(peso) || peso <= 0) return;

    this.service.agregarPesajeBalde(peso);
    this.pesoBaldeBruto = null;
    this.cdr.detectChanges();

    setTimeout(() => {
      if (this.scrollBaldes && this.scrollBaldes.nativeElement) {
        this.scrollBaldes.nativeElement.scrollLeft = this.scrollBaldes.nativeElement.scrollWidth;
      }

      if (this.inputBalde && this.inputBalde.nativeElement) {
        this.inputBalde.nativeElement.focus();
      }
    }, 0);
  }

  public eliminarBalde() {
    this.service.eliminarUltimoBalde();
    this.cdr.detectChanges();
  }

  public guardarCorte() {
    if (!this.pesoGrams || !this.cantAnimMuestra || Number(this.cantAnimMuestra) <= 0) {
      Swal.fire('Muestra Incompleta', 'Ingresa el Peso (g) y Cantidad de Animales de la gramera.', 'warning');
      return;
    }

    // 2. Validar que existan libras acumuladas para procesar el corte
    const acumuladoActual = this.service.librasAcumuladasCorteActual();
    if (acumuladoActual <= 0) {
      Swal.fire('Sin Libras Disponibles', 'Debes ingresar al menos un pesaje de balde antes de guardar un corte.', 'warning');
      return;
    }

    this.service.guardarCorteMuestreado(Number(this.pesoGrams), Number(this.cantAnimMuestra));
    this.pesoGrams = null;
    this.cantAnimMuestra = null;
    this.cdr.detectChanges();
  }

  public finalizarTransferencia(): void {
    Swal.fire({
      title: '¿Finalizar Transferencia?',
      text: 'Se guardará en el historial y se despejará la pantalla para un nuevo lote.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#2b6cb0',
      cancelButtonColor: '#6e7881',
      confirmButtonText: 'Sí, finalizar y respaldar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.service.finalizarTransferencia();
        this.limpiarFormularioLocal();
        this.cdr.detectChanges();
        Swal.fire('Finalizado', 'El reporte actual se respaldó en el historial.', 'success');
      }
    });
  }

  get flacidezCalculada(): number | null {
    if (this.dureza === null || this.dureza === undefined || isNaN(this.dureza)) {
      return null;
    }

    // Asegura que dureza esté entre 0 y 100
    const d = Math.min(Math.max(this.dureza, 0), 100);
    // Asegura que la muda no haga superar el 100%
    const m = Math.min(Math.max(this.muda || 0, 0), 100 - d);

    return 100 - d - m;
  }

  descargarPDF(): void {
    window.print();
  }
}