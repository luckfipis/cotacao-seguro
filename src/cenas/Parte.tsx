import { createContext, useContext } from 'react'
import type { ReactNode } from 'react'

export interface Luzes {
  acesos: string[]
  destaque?: string
}

export const LuzesDaCena = createContext<Luzes>({ acesos: [] })

interface Props {
  id: string
  nome: string
  /** Onde fica o nome. Com `fora`, ele fica sobre o fundo escuro. */
  x: number
  y: number
  fora?: boolean
  base: ReactNode
  children?: ReactNode
}

/** Um pedaço do desenho. Cada um é uma proteção e acende quando ela é escolhida. */
export function Parte({ id, nome, x, y, fora, base, children }: Props) {
  const { acesos, destaque } = useContext(LuzesDaCena)
  const classes = ['parte']
  if (acesos.includes(id)) classes.push('acesa')
  if (destaque === id) classes.push('destaque')

  return (
    <g className={classes.join(' ')}>
      <g className="base">{base}</g>
      <g className="detalhe">{children}</g>
      <text className={fora ? 'fora' : undefined} x={x} y={y}>
        {nome}
      </text>
    </g>
  )
}
