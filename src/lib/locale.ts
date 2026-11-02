/**
 * Locale es-BO (Español — Bolivia).
 * date-fns no incluye es-BO en su bundle, así que lo construimos
 * derivándolo de `es` y sobreescribiendo el código de locale.
 */
import { es } from 'date-fns/locale'
import type { Locale } from 'date-fns'

export const esBO: Locale = {
  ...es,
  code: 'es-BO',
}

/** Formato estándar de la app: dd/MM/yyyy */
export const DATE_FORMAT = 'dd/MM/yyyy'
