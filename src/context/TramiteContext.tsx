import { createContext, useContext } from 'react'
import { useTramites } from '../useTramites'

type TramiteContextValue = ReturnType<typeof useTramites>

const TramiteContext = createContext<TramiteContextValue | null>(null)

export function TramiteProvider({ children }: { children: React.ReactNode }) {
  const value = useTramites()
  return <TramiteContext.Provider value={value}>{children}</TramiteContext.Provider>
}

export function useTramiteContext(): TramiteContextValue {
  const ctx = useContext(TramiteContext)
  if (!ctx) throw new Error('useTramiteContext must be used inside TramiteProvider')
  return ctx
}
