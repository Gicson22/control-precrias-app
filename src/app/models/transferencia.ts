export interface CorteMuestreo {
  numeroCorte: number;
  pesoAnimG: number | null;
  cantAnimMuestra: number;
  gramajePLGR: number;
  librasTotales: number;
  cantAnimLote: number;
  totalAcumulado: number;
  esCierre: boolean;
}

export interface HeaderReporte {
  fechaHora: string;
  responsable: string;
  piscinaOrigen: string;
  piscinaDestino: string;
  corteBase: number;
  hectareasPD: number;
  densidadSiembra: number;
  taraBalde: number;
  oxigenoPrecria?: number | null;
  tempPrecria?: number | null;
  oxigenoPiscina?: number | null;
  tempPiscina?: number | null;
  dureza?: number | null;
  muda?: number | null;
  distanciaMts?: number | null;
}