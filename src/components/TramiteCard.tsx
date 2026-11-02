import { Link } from 'react-router-dom'
import { format, formatDistanceToNow, parseISO, isPast } from 'date-fns'
import { esBO, DATE_FORMAT } from '../lib/locale'
import type { Tramite } from '../types'
import { TIPO_LABELS } from '../types'
import { EstadoBadge } from './EstadoBadge'

interface Props {
  tramite: Tramite
}

export function TramiteCard({ tramite }: Props) {
  const overdue =
    tramite.fechaLimite &&
    isPast(parseISO(tramite.fechaLimite)) &&
    tramite.estado !== 'resuelto' &&
    tramite.estado !== 'rechazado'

  const sinRespuesta = tramite.respuestas.length === 0

  return (
    <Link
      to={`/tramite/${tramite.id}`}
      className="block rounded-xl border bg-white p-4 shadow-sm transition hover:shadow-md hover:border-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wide">
            {TIPO_LABELS[tramite.tipo]} · {tramite.dependencia}
          </p>
          <h2 className="mt-0.5 text-base font-semibold text-slate-900 truncate">
            {tramite.titulo}
          </h2>
        </div>
        <EstadoBadge estado={tramite.estado} size="sm" />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
        <span>
          Iniciado{' '}
          {formatDistanceToNow(parseISO(tramite.fechaInicio), {
            addSuffix: true,
            locale: esBO,
          })}
        </span>

        {tramite.fechaLimite && (
          <span className={overdue ? 'text-red-600 font-medium' : ''}>
            {overdue
              ? `⚠ Plazo vencido (${format(parseISO(tramite.fechaLimite), DATE_FORMAT, { locale: esBO })})`
              : `Límite: ${format(parseISO(tramite.fechaLimite), DATE_FORMAT, { locale: esBO })}`}
          </span>
        )}

        <span className={sinRespuesta ? 'text-amber-600 font-medium' : ''}>
          {tramite.respuestas.length === 0
            ? 'Sin respuestas'
            : `${tramite.respuestas.length} respuesta${tramite.respuestas.length > 1 ? 's' : ''}`}
        </span>
      </div>
    </Link>
  )
}
