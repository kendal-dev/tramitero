/**
 * Repository module — única capa que toca localStorage.
 * Para cambiar la persistencia (IndexedDB, remote API, etc.)
 * basta con modificar este archivo.
 */
import type { Tramite } from '../types'

const KEY = 'tramitero_v1'

export function loadTramites(): Tramite[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    return JSON.parse(raw) as Tramite[]
  } catch {
    return []
  }
}

export function saveTramites(tramites: Tramite[]): void {
  localStorage.setItem(KEY, JSON.stringify(tramites))
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}
