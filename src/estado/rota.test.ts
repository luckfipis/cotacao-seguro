import { expect, it } from 'vitest'
import { lerRota } from './rota'

it.each([
  ['#carro/protecao', 'carro', 'protecao'],
  ['#saude', 'saude', 'dados'],
  ['#casa/inventada', 'casa', 'dados'],
])('entende %s', (hash, id, etapa) => {
  const rota = lerRota(hash)
  expect(rota?.seguro.id).toBe(id)
  expect(rota?.etapa).toBe(etapa)
})

it.each(['', '#', '#viagem/dados'])('"%s" é a página inicial', (hash) => {
  expect(lerRota(hash)).toBeNull()
})
