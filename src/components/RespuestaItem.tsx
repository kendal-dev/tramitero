import { format, parseISO } from 'date-fns'
import { esBO, DATE_FORMAT } from '../lib/locale'
import type { Respuesta } from '../types'

const CANAL_ICON: Record<Respuesta['canal'], string> = {
  presencial:  '🏛',
  email:       '✉️',
  telefono:    '📞',
  plataforma:  '🖥',
  otro:        '📋',
}

interface Props {
  respuesta: Respuesta
  onDelete: () => void
}

export function RespuestaItem({ respuesta, onDelete }: Props) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-lg" aria-hidden="true">{CANAL_ICON[respuesta.canal]}</span>
          <div>
            <p className="text-sm font-semibold text-slate-900">{respuesta.autor}</p>
            <p className="text-xs text-slate-500">
              {format(parseISO(respuesta.fecha), DATE_FORMAT, { locale: esBO })}
            </p>
          </div>
        </div>
        <button
          onClick={onDelete}
          aria-label="Eliminar respuesta"
          className="text-xs text-slate-400 hover:text-red-600 transition-colors"
        >
          Eliminar
        </button>
      </header>
      <p className="text-sm text-slate-700 whitespace-pre-wrap">{respuesta.contenido}</p>
    </article>
  )
}
