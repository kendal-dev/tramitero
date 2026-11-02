import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useTramiteContext } from '../context/TramiteContext'
import { TramiteCard } from '../components/TramiteCard'
import type { EstadoTramite, TipoTramite } from '../types'
import { ESTADO_LABELS, TIPO_LABELS } from '../types'

const TODOS = 'todos'

export function Dashboard() {
  const { tramites } = useTramiteContext()
  const [filtroEstado, setFiltroEstado] = useState<EstadoTramite | typeof TODOS>(TODOS)
  const [filtroTipo, setFiltroTipo] = useState<TipoTramite | typeof TODOS>(TODOS)
  const [busqueda, setBusqueda] = useState('')

  const visibles = useMemo(() => {
    return tramites.filter(t => {
      if (filtroEstado !== TODOS && t.estado !== filtroEstado) return false
      if (filtroTipo !== TODOS && t.tipo !== filtroTipo) return false
      if (busqueda) {
        const q = busqueda.toLowerCase()
        return (
          t.titulo.toLowerCase().includes(q) ||
          t.dependencia.toLowerCase().includes(q) ||
          t.descripcion.toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [tramites, filtroEstado, filtroTipo, busqueda])

  // Summary counts
  const pendientes = tramites.filter(t => t.estado === 'pendiente').length
  const sinRespuesta = tramites.filter(t => t.respuestas.length === 0).length

  const selectClass =
    'rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white'

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-2xl font-bold text-slate-900">Tramitero</h1>
        <Link
          to="/nuevo"
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          + Nuevo trámite
        </Link>
      </div>
      <p className="text-sm text-slate-500 mb-6">Tu registro personal de trámites universitarios.</p>

      {/* Summary pills — only show when there's something to flag */}
      {tramites.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-6">
          {pendientes > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-medium text-amber-800">
              ⏳ {pendientes} pendiente{pendientes > 1 ? 's' : ''}
            </span>
          )}
          {sinRespuesta > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 border border-red-200 px-3 py-1 text-xs font-medium text-red-700">
              ⚠ {sinRespuesta} sin respuesta{sinRespuesta > 1 ? '' : ''}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600">
            {tramites.length} total
          </span>
        </div>
      )}

      {/* Filters */}
      {tramites.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          <input
            type="search"
            placeholder="Buscar…"
            value={busqueda}
            onChange={e => setBusqueda(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-0 flex-1"
          />
          <select
            value={filtroEstado}
            onChange={e => setFiltroEstado(e.target.value as EstadoTramite | typeof TODOS)}
            aria-label="Filtrar por estado"
            className={selectClass}
          >
            <option value={TODOS}>Todos los estados</option>
            {(Object.entries(ESTADO_LABELS) as [EstadoTramite, string][]).map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
          <select
            value={filtroTipo}
            onChange={e => setFiltroTipo(e.target.value as TipoTramite | typeof TODOS)}
            aria-label="Filtrar por tipo"
            className={selectClass}
          >
            <option value={TODOS}>Todos los tipos</option>
            {(Object.entries(TIPO_LABELS) as [TipoTramite, string][]).map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
        </div>
      )}

      {/* List */}
      {tramites.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-slate-200 p-12 text-center">
          <p className="text-4xl mb-3">📂</p>
          <p className="font-semibold text-slate-700">No hay trámites registrados</p>
          <p className="mt-1 text-sm text-slate-500">
            Registrá tu primer trámite antes de ir a la ventanilla.
          </p>
          <Link
            to="/nuevo"
            className="mt-4 inline-block rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            + Registrar trámite
          </Link>
        </div>
      ) : visibles.length === 0 ? (
        <p className="text-center text-sm text-slate-400 py-10">
          Ningún trámite coincide con los filtros.
        </p>
      ) : (
        <ul className="space-y-3" role="list">
          {visibles.map(t => (
            <li key={t.id}>
              <TramiteCard tramite={t} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
