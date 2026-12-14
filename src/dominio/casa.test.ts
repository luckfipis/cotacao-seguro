import { describe, expect, it } from 'vitest'
import { casa } from './casa'
import { lerRespostas } from './campos'
import type { Nivel, Protecao } from './seguro'

const rascunho = {
  tipo: 'casa',
  moradia: 'propria',
  cep: '06000-000',
  conteudo: '40.000',
  reconstrucao: '250.000',
}
const cotar = (novo = {}) =>
  casa.cotar(lerRespostas(casa.campos, { ...rascunho, ...novo }).respostas!)

const completa: Protecao = { coberturas: casa.coberturas.map((c) => c.id), nivel: 'media' }
const basica: Protecao = { coberturas: ['incendio'], nivel: 'media' }
const dividir = (cobertura: string, prejuizo: number, protecao = completa) =>
  cotar().dividir({ cobertura, prejuizo, dias: 365 }, protecao)

describe('preço', () => {
  it('soma as proteções e aplica a região', () => {
    expect(cotar().preco(completa)).toBe(6994)
    expect(cotar().preco(basica)).toBe(1595)
  })

  it('cai quando a franquia sobe', () => {
    const preco = (nivel: Nivel) => cotar().preco({ ...completa, nivel })
    expect(preco('baixa')).toBeGreaterThan(preco('media'))
    expect(preco('media')).toBeGreaterThan(preco('alta'))
  })

  it('no aluguel, não cobra pela construção e respeita o mínimo', () => {
    expect(cotar({ moradia: 'alugada', conteudo: '5.000' }).preco(basica)).toBe(1200)
  })
})

describe('quanto o seguro paga', () => {
  it.each([
    ['desconta a franquia', 'eletricos', 3200, 2560, 640],
    ['usa a franquia mínima', 'vidros', 700, 300, 400],
    ['não paga se não passar da franquia', 'vidros', 400, 0, 400],
    ['para no limite', 'vidros', 5000, 3000, 2000],
    ['não tem franquia em incêndio', 'incendio', 18000, 18000, 0],
  ])('%s', (_, cobertura, prejuizo, seguro, voce) => {
    expect(dividir(cobertura, prejuizo)).toMatchObject({ seguro, voce })
  })

  it('não paga o que não foi contratado', () => {
    expect(dividir('roubo', 6500, basica)).toMatchObject({ seguro: 0, voce: 6500 })
  })
})
