import type { Rascunho } from '../dominio/campos'
import { NIVEIS } from '../dominio/seguro'
import type { Protecao, Seguro } from '../dominio/seguro'
import { SEGUROS } from '../dominio/seguros'

export interface Pedido {
  rascunho: Rascunho
  protecao: Protecao
}

/** Um pedido para cada seguro, pelo id. */
export type Pedidos = Record<string, Pedido>

export const CHAVE = 'abrigo:pedidos'

export const pedidoVazio = (seguro: Seguro): Pedido => ({
  rascunho: {},
  protecao: seguro.protecaoInicial,
})

const ehObjeto = (valor: unknown): valor is Record<string, unknown> =>
  typeof valor === 'object' && valor !== null && !Array.isArray(valor)

function ehPedido(valor: unknown, seguro: Seguro): valor is Pedido {
  if (!ehObjeto(valor) || !ehObjeto(valor.rascunho) || !ehObjeto(valor.protecao)) return false
  const { coberturas, nivel } = valor.protecao
  const ids = seguro.coberturas.map((c) => c.id)
  return (
    Object.values(valor.rascunho).every((campo) => typeof campo === 'string') &&
    NIVEIS.some((n) => n === nivel) &&
    Array.isArray(coberturas) &&
    coberturas.includes(ids[0]) &&
    coberturas.every((id) => ids.includes(id))
  )
}

// Cada seguro é conferido sozinho: um pedido estragado não apaga os outros.
export function carregar(): Pedidos {
  let salvo: unknown = null
  try {
    salvo = JSON.parse(localStorage.getItem(CHAVE) ?? 'null')
  } catch {
    // Dados quebrados ou armazenamento bloqueado: começa do zero.
  }
  return Object.fromEntries(
    SEGUROS.map((seguro) => {
      const pedido = ehObjeto(salvo) ? salvo[seguro.id] : null
      return [seguro.id, ehPedido(pedido, seguro) ? pedido : pedidoVazio(seguro)]
    }),
  )
}

export function salvar(pedidos: Pedidos): void {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(pedidos))
  } catch {
    // Sem espaço ou navegação privada: a cotação funciona, só não fica salva.
  }
}
