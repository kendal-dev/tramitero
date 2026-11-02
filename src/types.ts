// ─── Domain types for Tramitero ───────────────────────────────────────────────
//
// Regla no negociable: una Respuesta SIEMPRE tiene autor y fecha.
// El tipo lo hace imposible de omitir en tiempo de compilación.

export type EstadoTramite =
  | 'pendiente'    // registrado, sin respuesta aún
  | 'en_proceso'   // hay al menos una interacción, pero no resolución final
  | 'resuelto'     // trámite completado favorablemente
  | 'rechazado'    // trámite denegado formalmente
  | 'vencido'      // plazo expirado sin respuesta

export const ESTADO_LABELS: Record<EstadoTramite, string> = {
  pendiente:   'Pendiente',
  en_proceso:  'En proceso',
  resuelto:    'Resuelto',
  rechazado:   'Rechazado',
  vencido:     'Vencido',
}

export const ESTADO_COLORS: Record<EstadoTramite, string> = {
  pendiente:  'bg-amber-100 text-amber-800 border-amber-200',
  en_proceso: 'bg-blue-100 text-blue-800 border-blue-200',
  resuelto:   'bg-emerald-100 text-emerald-800 border-emerald-200',
  rechazado:  'bg-red-100 text-red-800 border-red-200',
  vencido:    'bg-slate-100 text-slate-600 border-slate-200',
}

export type TipoTramite =
  | 'inscripcion'
  | 'homologacion'
  | 'beca'
  | 'titulacion'
  | 'convalidacion'
  | 'certificado'
  | 'otro'

export const TIPO_LABELS: Record<TipoTramite, string> = {
  inscripcion:  'Inscripción',
  homologacion: 'Homologación',
  beca:         'Beca',
  titulacion:   'Titulación',
  convalidacion:'Convalidación',
  certificado:  'Certificado',
  otro:         'Otro',
}

/** Una respuesta institucional. Author + date son obligatorios. */
export interface Respuesta {
  id: string
  /** ISO-8601 date string: cuando ocurrió la interacción */
  fecha: string
  /** Nombre y cargo de quien respondió, p.ej. "Lic. Mamani – Depto. Registro" */
  autor: string
  /** Texto de la respuesta o nota */
  contenido: string
  /** Canal por el que llegó la respuesta */
  canal: 'presencial' | 'email' | 'telefono' | 'plataforma' | 'otro'
}

/** Un trámite abierto por el estudiante. */
export interface Tramite {
  id: string
  /** Título corto que el estudiante le pone, p.ej. "Homologación de Cálculo II" */
  titulo: string
  tipo: TipoTramite
  /** Unidad/dependencia institucional donde se presentó */
  dependencia: string
  descripcion: string
  /** ISO-8601 date string: cuando el estudiante lo presentó */
  fechaInicio: string
  /** ISO-8601 date string: plazo esperado de resolución, opcional */
  fechaLimite?: string
  estado: EstadoTramite
  /** Número de referencia, expediente, etc. – libre */
  referencia?: string
  respuestas: Respuesta[]
  /** ISO-8601: última vez que se modificó el registro */
  updatedAt: string
}
