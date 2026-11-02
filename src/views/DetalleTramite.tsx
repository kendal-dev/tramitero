import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { format, parseISO, isPast } from 'date-fns'
import { useTramiteContext } from '../context/TramiteContext'
import { EstadoBadge } from '../components/EstadoBadge'
import { RespuestaForm } from '../components/RespuestaForm'
import { RespuestaItem } from '../components/RespuestaItem'
import { esBO, DATE_FORMAT } from '../lib/locale'
import type { EstadoTramite } from '../types'
import { TIPO_LABELS, ESTADO_LABELS } from '../types'

const ESTADOS: EstadoTramite[] = ['pendiente', 'en_proceso', 'resuelto', 'rechazado', 'vencido']

export function DetalleTramite() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { tramites, addRespuesta, deleteRespuesta, setEstado, deleteTramite } = useTramiteContext()

  const tramite = tramites.find(t => t.id === id)
  const [showRespuestaForm, setShowRespuestaForm] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  if (!tramite) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <p className="text-4xl mb-3">🔍</p>
        <p className="font-semibold text-slate-700">Trámite no encontrado</p>
        <button
          onClick={() => navigate('/')}
          className="mt-4 text-sm text-blue-600 hover:underline"
        >
          Volver al inicio
        </button>
      </div>
    )
  }

  const overdue =
    tramite.fechaLimite &&
    isPast(parseISO(tramite.fechaLimite)) &&
    tramite.estado !== 'resuelto' &&
    tramite.estado !== 'rechazado'

  function handleAddRespuesta(draft: Parameters<typeof addRespuesta>[1]) {
    addRespuesta(tramite!.id, draft)
    setShowRespuestaForm(false)
  }

  function handleDelete() {
    deleteTramite(tramite!.id)
    navigate('/')
  }

  const metaLabel = 'text-xs font-medium text-slate-400 uppercase tracking-wide'
  const metaCell  = 'text-sm text-slate-800'

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      {/* Back */}
      <button
        onClick={() => navigate('/')}
        className="mb-6 flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800"
      >
        ← Mis trámites
      </button>

      {/* Header card */}
      <div className="rounded-xl border bg-white shadow-sm p-5 mb-6 space-y-4">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <p className="text-xs font-medium text-slate-400 uppercase tracking-wide">
              {TIPO_LABELS[tramite.tipo]} · {tramite.dependencia}
            </p>
            <h1 className="mt-0.5 text-xl font-bold text-slate-900">{tramite.titulo}</h1>
          </div>
          <EstadoBadge estado={tramite.estado} />
        </div>

        {tramite.descripcion && (
          <p className="text-sm text-slate-600 whitespace-pre-wrap">{tramite.descripcion}</p>
        )}

        {/* Meta grid */}
        <dl className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div>
            <dt className={metaLabel}>Presentado</dt>
            <dd className={metaCell}>
              {format(parseISO(tramite.fechaInicio), DATE_FORMAT, { locale: esBO })}
            </dd>
          </div>
          {tramite.fechaLimite && (
            <div>
              <dt className={metaLabel}>Plazo</dt>
              <dd className={`${metaCell} ${overdue ? 'text-red-600 font-medium' : ''}`}>
                {overdue && '⚠ '}
                {format(parseISO(tramite.fechaLimite), DATE_FORMAT, { locale: esBO })}
              </dd>
            </div>
          )}
          {tramite.referencia && (
            <div>
              <dt className={metaLabel}>Referencia</dt>
              <dd className="text-sm font-mono">{tramite.referencia}</dd>
            </div>
          )}
          <div>
            <dt className={metaLabel}>Respuestas</dt>
            <dd className={metaCell}>{tramite.respuestas.length}</dd>
          </div>
        </dl>

        {/* Estado selector */}
        <div className="flex items-center gap-3 pt-1 border-t border-slate-100">
          <label className="text-xs font-medium text-slate-500 shrink-0" htmlFor="estado-sel">
            Cambiar estado:
          </label>
          <select
            id="estado-sel"
            value={tramite.estado}
            onChange={e => setEstado(tramite.id, e.target.value as EstadoTramite)}
            className="rounded-lg border border-slate-300 px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {ESTADOS.map(s => (
              <option key={s} value={s}>{ESTADO_LABELS[s]}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Respuestas section */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-semibold text-slate-800">
            Respuestas institucionales{' '}
            <span className="text-slate-400 font-normal text-sm">
              ({tramite.respuestas.length})
            </span>
          </h2>
          {!showRespuestaForm && (
            <button
              onClick={() => setShowRespuestaForm(true)}
              className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              + Registrar respuesta
            </button>
          )}
        </div>

        {tramite.respuestas.length === 0 && !showRespuestaForm && (
          <div className="rounded-xl border-2 border-dashed border-amber-200 bg-amber-50 p-6 text-center mb-4">
            <p className="text-2xl mb-2">📭</p>
            <p className="font-semibold text-amber-800 text-sm">Sin respuestas registradas</p>
            <p className="mt-1 text-xs text-amber-700">
              Cada vez que alguien te diga algo, registralo con nombre y fecha.<br />
              Sin eso, es solo un recuerdo.
            </p>
          </div>
        )}

        {showRespuestaForm && (
          <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 mb-4">
            <p className="text-xs font-semibold text-blue-700 mb-3 uppercase tracking-wide">
              Nueva respuesta — nombre y fecha son obligatorios
            </p>
            <RespuestaForm
              onSubmit={handleAddRespuesta}
              onCancel={() => setShowRespuestaForm(false)}
            />
          </div>
        )}

        {tramite.respuestas.length > 0 && (
          <ul className="space-y-3" role="list">
            {[...tramite.respuestas]
              .sort((a, b) => b.fecha.localeCompare(a.fecha))
              .map(r => (
                <li key={r.id}>
                  <RespuestaItem
                    respuesta={r}
                    onDelete={() => deleteRespuesta(tramite.id, r.id)}
                  />
                </li>
              ))}
          </ul>
        )}
      </section>

      {/* Danger zone */}
      <div className="mt-10 pt-6 border-t border-slate-200">
        {!confirmDelete ? (
          <button
            onClick={() => setConfirmDelete(true)}
            className="text-xs text-slate-400 hover:text-red-600 transition-colors"
          >
            Eliminar este trámite
          </button>
        ) : (
          <div className="flex items-center gap-3 flex-wrap">
            <p className="text-sm text-red-700 font-medium">
              ¿Seguro? Esta acción no se puede deshacer.
            </p>
            <button
              onClick={handleDelete}
              className="rounded-lg bg-red-600 px-3 py-1 text-sm font-semibold text-white hover:bg-red-700"
            >
              Sí, eliminar
            </button>
            <button
              onClick={() => setConfirmDelete(false)}
              className="text-sm text-slate-500 hover:text-slate-800"
            >
              Cancelar
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
