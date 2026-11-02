import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { TipoTramite, EstadoTramite } from '../types'
import { TIPO_LABELS } from '../types'
import { useTramiteContext } from '../context/TramiteContext'

const TIPOS = Object.entries(TIPO_LABELS) as [TipoTramite, string][]

interface FormErrors {
  titulo?: string
  dependencia?: string
  fechaInicio?: string
}

export function NuevoTramite() {
  const { addTramite } = useTramiteContext()
  const navigate = useNavigate()

  const today = new Date().toISOString().slice(0, 10)

  const [titulo, setTitulo] = useState('')
  const [tipo, setTipo] = useState<TipoTramite>('inscripcion')
  const [dependencia, setDependencia] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [fechaInicio, setFechaInicio] = useState(today)
  const [fechaLimite, setFechaLimite] = useState('')
  const [referencia, setReferencia] = useState('')
  const [errors, setErrors] = useState<FormErrors>({})

  function validate(): FormErrors {
    const e: FormErrors = {}
    if (!titulo.trim()) e.titulo = 'El título es obligatorio.'
    if (!dependencia.trim()) e.dependencia = 'La dependencia es obligatoria.'
    if (!fechaInicio) e.fechaInicio = 'La fecha de inicio es obligatoria.'
    return e
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) { setErrors(errs); return }

    const id = addTramite({
      titulo: titulo.trim(),
      tipo,
      dependencia: dependencia.trim(),
      descripcion: descripcion.trim(),
      fechaInicio,
      ...(fechaLimite ? { fechaLimite } : {}),
      ...(referencia.trim() ? { referencia: referencia.trim() } : {}),
      estado: 'pendiente' as EstadoTramite,
    })
    navigate(`/tramite/${id}`)
  }

  const field = 'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
  const fieldErr = 'w-full rounded-lg border border-red-400 bg-red-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-400'
  const label = 'block text-sm font-medium text-slate-700 mb-1'

  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <button
        onClick={() => navigate('/')}
        className="mb-6 flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800"
      >
        ← Volver
      </button>

      <h1 className="text-2xl font-bold text-slate-900 mb-1">Nuevo trámite</h1>
      <p className="text-sm text-slate-500 mb-8">Registrá el trámite antes de ir a la ventanilla.</p>

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {/* Título */}
        <div>
          <label className={label} htmlFor="nt-titulo">
            Título <span className="text-red-500">*</span>
          </label>
          <input
            id="nt-titulo"
            type="text"
            placeholder="Ej: Homologación de Cálculo II"
            value={titulo}
            onChange={e => setTitulo(e.target.value)}
            className={errors.titulo ? fieldErr : field}
          />
          {errors.titulo && <p className="mt-1 text-xs text-red-600">{errors.titulo}</p>}
        </div>

        {/* Tipo + Dependencia */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={label} htmlFor="nt-tipo">Tipo</label>
            <select
              id="nt-tipo"
              value={tipo}
              onChange={e => setTipo(e.target.value as TipoTramite)}
              className={field}
            >
              {TIPOS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>
          <div>
            <label className={label} htmlFor="nt-dep">
              Dependencia <span className="text-red-500">*</span>
            </label>
            <input
              id="nt-dep"
              type="text"
              placeholder="Ej: Depto. Registro"
              value={dependencia}
              onChange={e => setDependencia(e.target.value)}
              className={errors.dependencia ? fieldErr : field}
            />
            {errors.dependencia && (
              <p className="mt-1 text-xs text-red-600">{errors.dependencia}</p>
            )}
          </div>
        </div>

        {/* Descripción */}
        <div>
          <label className={label} htmlFor="nt-desc">Descripción</label>
          <textarea
            id="nt-desc"
            rows={3}
            placeholder="Contexto adicional, qué pediste, qué documentos presentaste…"
            value={descripcion}
            onChange={e => setDescripcion(e.target.value)}
            className={`${field} resize-y`}
          />
        </div>

        {/* Fechas */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={label} htmlFor="nt-inicio">
              Fecha de presentación <span className="text-red-500">*</span>
            </label>
            <input
              id="nt-inicio"
              type="date"
              value={fechaInicio}
              max={today}
              onChange={e => setFechaInicio(e.target.value)}
              className={errors.fechaInicio ? fieldErr : field}
            />
            {errors.fechaInicio && (
              <p className="mt-1 text-xs text-red-600">{errors.fechaInicio}</p>
            )}
          </div>
          <div>
            <label className={label} htmlFor="nt-limite">Plazo esperado</label>
            <input
              id="nt-limite"
              type="date"
              value={fechaLimite}
              min={fechaInicio || today}
              onChange={e => setFechaLimite(e.target.value)}
              className={field}
            />
          </div>
        </div>

        {/* Referencia */}
        <div>
          <label className={label} htmlFor="nt-ref">N° de referencia / expediente</label>
          <input
            id="nt-ref"
            type="text"
            placeholder="Opcional — número de ticket, folio, etc."
            value={referencia}
            onChange={e => setReferencia(e.target.value)}
            className={field}
          />
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            Registrar trámite
          </button>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  )
}
