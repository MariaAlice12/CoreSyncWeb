import type { BracketType } from '../types'

export const BRACKET_OPTIONS: { value: BracketType; label: string }[] = [
  { value: 'single', label: 'Eliminação simples' },
  { value: 'double', label: 'Eliminação dupla' },
  { value: 'round-robin', label: 'Todos contra todos' },
]

/** "single" → "Eliminação simples", para mostrar na tela. */
export function bracketLabel(type: BracketType): string {
  return BRACKET_OPTIONS.find(o => o.value === type)?.label ?? type
}

const pad = (n: number) => String(n).padStart(2, '0')

/**
 * Data da API (ISO em UTC) → valor do <input type="datetime-local"> no fuso de
 * quem usa. Cortar a string ISO mostraria a hora em UTC (3 h a mais no Brasil)
 * e cada edição salva empurraria o evento para mais tarde.
 */
export function toDateTimeLocal(iso: string | null | undefined): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}
