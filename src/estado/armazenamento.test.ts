import { afterEach, expect, it, vi } from 'vitest'
import { casa } from '../dominio/casa'
import { SEGUROS } from '../dominio/seguros'
import { CHAVE, carregar, pedidoVazio, salvar } from './armazenamento'
import type { Pedidos } from './armazenamento'

const vazios: Pedidos = Object.fromEntries(SEGUROS.map((s) => [s.id, pedidoVazio(s)]))

afterEach(() => vi.restoreAllMocks())

it('guarda e recupera os pedidos', () => {
  const pedidos: Pedidos = {
    ...vazios,
    carro: {
      rascunho: { idade: '30' },
      protecao: { coberturas: ['batida', 'vidros'], nivel: 'alta' },
    },
  }
  salvar(pedidos)
  expect(carregar()).toEqual(pedidos)
})

it.each([
  ['nada salvo', null],
  ['texto quebrado', '{oi'],
  ['lista no lugar dos pedidos', '[]'],
  ['proteção que não existe', { coberturas: ['incendio', 'dragao'], nivel: 'alta' }],
  ['sem a proteção obrigatória', { coberturas: ['roubo'], nivel: 'alta' }],
  ['nível que não existe', { coberturas: ['incendio'], nivel: 'gigante' }],
])('começa do zero: %s', (_, salvo) => {
  const texto =
    typeof salvo === 'string' || salvo === null
      ? salvo
      : JSON.stringify({ casa: { rascunho: {}, protecao: salvo } })
  if (texto) localStorage.setItem(CHAVE, texto)
  expect(carregar()).toEqual(vazios)
})

it('um pedido estragado não apaga os outros', () => {
  const bom = { rascunho: { cep: '06000-000' }, protecao: casa.protecaoInicial }
  localStorage.setItem(CHAVE, JSON.stringify({ casa: bom, carro: 'estragado' }))
  expect(carregar()).toEqual({ ...vazios, casa: bom })
})

it('segue funcionando com o armazenamento bloqueado', () => {
  const bloqueio = () => {
    throw new Error('bloqueado')
  }
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(bloqueio)
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(bloqueio)
  expect(carregar()).toEqual(vazios)
  expect(() => salvar(vazios)).not.toThrow()
})
