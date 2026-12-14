import { useSyncExternalStore } from 'react'
import { SEGUROS } from '../dominio/seguros'
import type { Seguro } from '../dominio/seguro'

export const ETAPAS = ['dados', 'protecao', 'resultado'] as const
export type Etapa = (typeof ETAPAS)[number]

export interface Rota {
  seguro: Seguro
  etapa: Etapa
}

export const enderecoDe = (seguro: Seguro, etapa: Etapa) => `#${seguro.id}/${etapa}`

/** Devolve null na página inicial ou quando o endereço não existe. */
export function lerRota(hash: string): Rota | null {
  const [id, nomeDaEtapa] = hash.replace('#', '').split('/')
  const seguro = SEGUROS.find((s) => s.id === id)
  const etapa = ETAPAS.find((e) => e === nomeDaEtapa)
  return seguro ? { seguro, etapa: etapa ?? 'dados' } : null
}

function observar(aoMudar: () => void) {
  addEventListener('hashchange', aoMudar)
  return () => removeEventListener('hashchange', aoMudar)
}

/** A etapa fica no endereço, então o botão voltar do navegador volta uma etapa. */
export const useRota = () => lerRota(useSyncExternalStore(observar, () => location.hash))
