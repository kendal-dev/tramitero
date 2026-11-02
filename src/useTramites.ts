import { useState, useCallback } from 'react'
import type { Tramite, Respuesta, EstadoTramite } from './types'
import { loadTramites, saveTramites, generateId } from './lib/storage'

function persist(list: Tramite[]): Tramite[] {
  saveTramites(list)
  return list
}

export function useTramites() {
  const [tramites, setTramites] = useState<Tramite[]>(() => loadTramites())

  const addTramite = useCallback(
    (draft: Omit<Tramite, 'id' | 'respuestas' | 'updatedAt'>) => {
      const nuevo: Tramite = {
        ...draft,
        id: generateId(),
        respuestas: [],
        updatedAt: new Date().toISOString(),
      }
      setTramites(prev => persist([nuevo, ...prev]))
      return nuevo.id
    },
    [],
  )

  const updateTramite = useCallback(
    (id: string, changes: Partial<Omit<Tramite, 'id' | 'respuestas'>>) => {
      setTramites(prev =>
        persist(
          prev.map(t =>
            t.id === id ? { ...t, ...changes, updatedAt: new Date().toISOString() } : t,
          ),
        ),
      )
    },
    [],
  )

  const deleteTramite = useCallback((id: string) => {
    setTramites(prev => persist(prev.filter(t => t.id !== id)))
  }, [])

  /** Adds a response to a trámite. Author + date are required by the Respuesta type. */
  const addRespuesta = useCallback(
    (tramiteId: string, draft: Omit<Respuesta, 'id'>) => {
      const respuesta: Respuesta = { ...draft, id: generateId() }
      setTramites(prev =>
        persist(
          prev.map(t =>
            t.id === tramiteId
              ? {
                  ...t,
                  respuestas: [...t.respuestas, respuesta],
                  // Automatically advance state to en_proceso if still pending
                  estado: t.estado === 'pendiente' ? 'en_proceso' : t.estado,
                  updatedAt: new Date().toISOString(),
                }
              : t,
          ),
        ),
      )
    },
    [],
  )

  const deleteRespuesta = useCallback((tramiteId: string, respuestaId: string) => {
    setTramites(prev =>
      persist(
        prev.map(t =>
          t.id === tramiteId
            ? {
                ...t,
                respuestas: t.respuestas.filter(r => r.id !== respuestaId),
                updatedAt: new Date().toISOString(),
              }
            : t,
        ),
      ),
    )
  }, [])

  const setEstado = useCallback((id: string, estado: EstadoTramite) => {
    setTramites(prev =>
      persist(
        prev.map(t =>
          t.id === id ? { ...t, estado, updatedAt: new Date().toISOString() } : t,
        ),
      ),
    )
  }, [])

  return {
    tramites,
    addTramite,
    updateTramite,
    deleteTramite,
    addRespuesta,
    deleteRespuesta,
    setEstado,
  }
}
