import type { EstadoTramite } from '../types'
import { ESTADO_LABELS, ESTADO_COLORS } from '../types'

interface Props {
  estado: EstadoTramite
  size?: 'sm' | 'md'
}

export function EstadoBadge({ estado, size = 'md' }: Props) {
  const base = 'inline-flex items-center rounded-full border font-medium'
  const sizeClass = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-sm'
  return (
    <span className={`${base} ${sizeClass} ${ESTADO_COLORS[estado]}`}>
      {ESTADO_LABELS[estado]}
    </span>
  )
}
