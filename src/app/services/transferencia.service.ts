import { Injectable, computed, signal, effect, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CorteMuestreo, HeaderReporte } from '../models/transferencia';

const STORAGE_KEY = 'omarsa_transferencia_activa';
const HISTORIAL_KEY = 'omarsa_transferencias_archivadas';

export interface ReporteArchivado {
  id: number;
  fechaCierre: string;
  header: HeaderReporte;
  cortes: CorteMuestreo[];
  totalAnimales: number;
  porcentajeAvance: number;
}

@Injectable({
  providedIn: 'root'
})
export class TransferenciaService {
  private readonly GRAMOS_POR_LIBRA = 454;
  private platformId = inject(PLATFORM_ID);
  private isBrowser = isPlatformBrowser(this.platformId);

  public header = signal<HeaderReporte>({
    fechaHora: '',
    responsable: '',
    piscinaOrigen: '',
    piscinaDestino: '',
    hectareasPD: 0,
    densidadSiembra: 0,
    corteBase: 200,
    taraBalde: 0
  });

  public cortes = signal<CorteMuestreo[]>([]);
  public historialBaldesCorteActual = signal<number[]>([]);
  
  // 1. SIGNAL PARA MANEJAR EL HISTORIAL EN TIEMPO REAL
  public historialTransferencias = signal<ReporteArchivado[]>([]);

  public librasAcumuladasCorteActual = computed(() => {
    const historial = this.historialBaldesCorteActual();
    const total = historial.reduce((acc, peso) => acc + peso, 0);
    return Number(total.toFixed(2));
  });

  public sesionIniciada = computed(() => {
    return !!this.header().piscinaOrigen && this.header().piscinaOrigen.trim() !== '';
  });

  constructor() {
    if (this.isBrowser) {
      this.cargarHistorialDesdeStorage();
    }

    // Auto-guardado de la sesión activa
    effect(() => {
      if (!this.isBrowser) return;

      const estado = {
        header: this.header(),
        cortes: this.cortes(),
        historialBaldes: this.historialBaldesCorteActual()
      };

      if (this.header().piscinaOrigen) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(estado));
      }
    });
  }

  // Carga inicial del historial archivado
  public cargarHistorialDesdeStorage() {
    if (!this.isBrowser) return;
    const raw = localStorage.getItem(HISTORIAL_KEY);
    if (raw) {
      try {
        this.historialTransferencias.set(JSON.parse(raw));
      } catch (e) {
        console.error('Error al cargar historial', e);
      }
    }
  }

  public tieneSesionGuardada(): boolean {
    if (!this.isBrowser) return false;
    return !!localStorage.getItem(STORAGE_KEY);
  }

  public cargarEstadoGuardado() {
    if (!this.isBrowser) return;

    const dataGuardada = localStorage.getItem(STORAGE_KEY);
    if (dataGuardada) {
      try {
        const parsed = JSON.parse(dataGuardada);
        if (parsed.header) this.header.set(parsed.header);
        if (parsed.cortes) this.cortes.set(parsed.cortes);
        if (parsed.historialBaldes) this.historialBaldesCorteActual.set(parsed.historialBaldes);
      } catch (e) {
        console.error('Error al restaurar sesión previa', e);
      }
    }
  }

  public finalizarTransferencia() {
    if (this.isBrowser) {
      if (this.header().piscinaOrigen) {
        this.respaldarEnHistorial();
      }
      localStorage.removeItem(STORAGE_KEY);
    }
    
    this.limpiarMemoriaLocal();
  }

  // Respaldar reporte en localStorage
  private respaldarEnHistorial() {
    try {
      const actualHistorial = [...this.historialTransferencias()];
      
      const copiaSeguridad: ReporteArchivado = {
        id: new Date().getTime(),
        fechaCierre: new Date().toLocaleString('es-EC', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true }),
        header: { ...this.header() },
        cortes: [...this.cortes()],
        totalAnimales: this.totalCamaronesMovidos(),
        porcentajeAvance: this.porcentajeAvance()
      };

      const nuevoHistorial = [copiaSeguridad, ...actualHistorial];
      this.historialTransferencias.set(nuevoHistorial);
      localStorage.setItem(HISTORIAL_KEY, JSON.stringify(nuevoHistorial));
    } catch (e) {
      console.error('Error al crear respaldo histórico', e);
    }
  }

  // 2. ELIMINAR UN REGISTRO ESPECÍFICO DEL HISTORIAL
  public eliminarRegistroHistorial(id: number) {
    if (!this.isBrowser) return;
    const filtrado = this.historialTransferencias().filter(item => item.id !== id);
    this.historialTransferencias.set(filtrado);
    localStorage.setItem(HISTORIAL_KEY, JSON.stringify(filtrado));
  }

  private limpiarMemoriaLocal() {
    this.header.set({
      fechaHora: '',
      responsable: '',
      piscinaOrigen: '',
      piscinaDestino: '',
      hectareasPD: 0,
      densidadSiembra: 0,
      corteBase: 200,
      taraBalde: 0
    });
    this.cortes.set([]);
    this.historialBaldesCorteActual.set([]);
  }

  public iniciarSesion(datos: Partial<HeaderReporte>) {
    const now = new Date();
    this.header.set({
      fechaHora: now.toLocaleString('es-EC', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true }),
      responsable: datos.responsable || '',
      piscinaOrigen: datos.piscinaOrigen || '',
      piscinaDestino: datos.piscinaDestino || '',
      hectareasPD: datos.hectareasPD || 0,
      densidadSiembra: datos.densidadSiembra || 0,
      corteBase: datos.corteBase || 200,
      taraBalde: 0
    });
    this.cortes.set([]);
    this.historialBaldesCorteActual.set([]);
  }

  public agregarPesajeBalde(pesoLB: number) {
    const pesoDirecto = Number(pesoLB) || 0;
    if (pesoDirecto <= 0) return;
    this.historialBaldesCorteActual.update(historial => [...historial, pesoDirecto]);
  }

  public eliminarUltimoBalde() {
    this.historialBaldesCorteActual.update(historial => historial.slice(0, -1));
  }

  public guardarCorteMuestreado(pesoG: number, cantAnim: number) {
    const listaActual = [...this.cortes()];
    const numCorte = listaActual.length + 1;
    const limiteCorte = Number(this.header().corteBase) || 200;
    
    const acumuladoActual = this.librasAcumuladasCorteActual();

    // Protección adicional en capa de servicio
    if (acumuladoActual <= 0) {
      return;
    }

    const librasTotalesCorte = acumuladoActual >= limiteCorte ? limiteCorte : acumuladoActual;
    const sobrante = acumuladoActual > limiteCorte ? Number((acumuladoActual - limiteCorte).toFixed(2)) : 0;
    
    const divisionDirecta = Number(pesoG) / Number(cantAnim);
    
    const gramajePLGR = Math.floor(divisionDirecta * 100) / 100;
    //const gramajePLGR = Number((Number(pesoG) / Number(cantAnim)).toFixed(2));
    const cantAnimLote = Math.round((librasTotalesCorte * this.GRAMOS_POR_LIBRA) / gramajePLGR);

    const acumAnterior = listaActual.length > 0 ? listaActual[listaActual.length - 1].totalAcumulado : 0;
    const totalAcumulado = acumAnterior + cantAnimLote;

    const nuevoCorte: CorteMuestreo = {
      numeroCorte: numCorte,
      pesoAnimG: Number(pesoG),
      cantAnimMuestra: Number(cantAnim),
      gramajePLGR: gramajePLGR,
      librasTotales: librasTotalesCorte,
      cantAnimLote: cantAnimLote,
      totalAcumulado: totalAcumulado,
      esCierre: false
    };

    this.cortes.set([...listaActual, nuevoCorte]);
    this.historialBaldesCorteActual.set(sobrante > 0 ? [sobrante] : []);
  }

  // Métricas de cálculo
  public metrosCuadradosPD = computed(() => Number(this.header().hectareasPD) * 10000);
  public totalAnimalesRequeridos = computed(() => this.metrosCuadradosPD() * Number(this.header().densidadSiembra));
  public totalLibrasTransferidas = computed(() => this.cortes().reduce((acc, c) => acc + (c.librasTotales || 0), 0));
  public gramajePromedio = computed(() => {
    const lista = this.cortes();
    if (lista.length === 0) return 0;
    const promedio = lista.reduce((acc, c) => acc + c.gramajePLGR, 0) / lista.length;

    // Truncado a 2 decimales
    return Math.floor(promedio * 100) / 100;
  });
  public totalCamaronesMovidos = computed(() => {
    const lista = this.cortes();
    return lista.length === 0 ? 0 : lista[lista.length - 1].totalAcumulado;
  });
  public porcentajeAvance = computed(() => {
    const meta = this.totalAnimalesRequeridos();
    return meta === 0 ? 0 : Number(((this.totalCamaronesMovidos() / meta) * 100).toFixed(1));
  });
}