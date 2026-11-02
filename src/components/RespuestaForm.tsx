import { useState } from 'react'
import type { Respuesta } from '../types'

type Canal = Respuesta['canal']

const CANALES: { value: Canal; label: string }[] = [
  { value: 'presencial', label: 'Presencial' },
  { value: 'email', label: 'Email' },
  { value: 'telefono', label: 'Teléfono' },
  { value: 'plataforma', label: 'Plataforma/sistema' },
  { value: 'otro', label: 'Otro' },
]

interface Props {
  onSubmit: (draft: Omit<Respuesta, 'id'>) => void
  onCancel: () => void
}

export function RespuestaForm({ onSubmit, onCancel }: Props) {
  const today = new Date().toISOString().slice(0, 10)

  const [fecha, setFecha] = useState(today)
  const [autor, setAutor] = useState('')
  const [contenido, setContenido] = useState('')
  const [canal, setCanal] = useState<Canal>('presencial')

  const [errors, setErrors] = useState<{ fecha?: string; autor?: string; contenido?: string }>({})

  function validate() {
    const e: typeof errors = {}
    if (!fecha) e.fecha = 'La fecha es obligatoria.'
    if (!autor.trim()) e.autor = 'El nombre de quien respondió es obligatorio.'
    if (!contenido.trim()) e.contenido = 'El contenido de la respuesta es obligatorio.'
    return e
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }
    onSubmit({ fecha, autor: autor.trim(), contenido: contenido.trim(), canal })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {/* Author — most important field, shown first */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="resp-autor">
          Quién respondió <span className="text-red-500">*</span>
        </label>
        <input
          id="resp-autor"
          type="text"
          placeholder="Ej: Lic. Mamani — Depto. Registro"
          value={autor}
          onChange={e => setAutor(e.target.value)}
          className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            errors.autor ? 'border-red-400 bg-red-50' : 'border-slate-300'
          }`}
        />
        {errors.autor && <p className="mt-1 text-xs text-red-600">{errors.autor}</p>}
      </div>

      {/* Date */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="resp-fecha">
          Fecha de la respuesta <span className="text-red-500">*</span>
        </label>
        <input
          id="resp-fecha"
          type="date"
          value={fecha}
          max={today}
          onChange={e => setFecha(e.target.value)}
          className={`rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            errors.fecha ? 'border-red-400 bg-red-50' : 'border-slate-300'
          }`}
        />
        {errors.fecha && <p className="mt-1 text-xs text-red-600">{errors.fecha}</p>}
      </div>

      {/* Canal */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="resp-canal">
          Canal
        </label>
        <select
          id="resp-canal"
          value={canal}
          onChange={e => setCanal(e.target.value as Canal)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {CANALES.map(c => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      {/* Content */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="resp-contenido">
          Qué dijeron <span className="text-red-500">*</span>
        </label>
        <textarea
          id="resp-contenido"
          rows={4}
          placeholder="Anotá exactamente lo que te dijeron, aunque sea vago."
          value={contenido}
          onChange={e => setContenido(e.target.value)}
          className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y ${
            errors.contenido ? 'border-red-400 bg-red-50' : 'border-slate-300'
          }`}
        />
        {errors.contenido && <p className="mt-1 text-xs text-red-600">{errors.contenido}</p>}
      </div>

      <div className="flex gap-2 pt-1">
        <button
          type="submit"
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          Guardar respuesta
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Cancelar
        </button>
      </div>
    </form>
  )
}
