import { describe, expect, it } from 'vitest'
import { lerRespostas } from './campos'
import { saude } from './saude'
import type { Nivel, Protecao } from './seguro'

const rascunho = { idade: '30', quarto: 'coletivo', cep: '06000-000' }
const cotar = (novo = {}) =>
  saude.cotar(lerRespostas(saude.campos, { ...rascunho, ...novo }).respostas!)

const completa: Protecao = { coberturas: saude.coberturas.map((c) => c.id), nivel: 'media' }
const dividir = (cobertura: string, prejuizo: number, dias: number, nivel: Nivel = 'media') =>
  cotar().dividir({ cobertura, prejuizo, dias }, { ...completa, nivel })

describe('preço', () => {
  it('soma as proteções e aplica idade e região', () => {
    expect(cotar().preco(completa)).toBe(67760)
  })

  it('muda só quando troca de faixa de idade', () => {
    const preco = (idade: string) => cotar({ idade }).preco(completa)
    expect(preco('29')).toBe(preco('33'))
    expect(preco('34')).toBeGreaterThan(preco('33'))
    expect(preco('59')).toBe(preco('99'))
  })

  it('quarto individual só encarece a internação', () => {
    const semInternacao: Protecao = { coberturas: ['consultas'], nivel: 'media' }
    const individual = cotar({ quarto: 'individual' })
    expect(individual.preco(completa)).toBeGreaterThan(cotar().preco(completa))
    expect(individual.preco(semInternacao)).toBe(cotar().preco(semInternacao))
  })
})

describe('quanto o seguro paga', () => {
  it('cobra uma parte de cada uso', () => {
    expect(dividir('consultas', 350, 365)).toMatchObject({ seguro: 280, voce: 70 })
  })

  it('a parte da pessoa tem um teto', () => {
    expect(dividir('internacao', 16000, 365)).toMatchObject({ seguro: 15850, voce: 150 })
  })

  it('paga tudo sem coparticipação', () => {
    expect(dividir('internacao', 16000, 365, 'baixa')).toMatchObject({ seguro: 16000, voce: 0 })
  })

  it('não paga durante a carência', () => {
    expect(dividir('internacao', 16000, 179)).toMatchObject({ seguro: 0, voce: 16000 })
    expect(dividir('internacao', 16000, 180)).toMatchObject({ voce: 150 })
  })

  it('a urgência vale a partir do dia seguinte', () => {
    expect(dividir('urgencia', 2400, 0)).toMatchObject({ seguro: 0 })
    expect(dividir('urgencia', 2400, 1)).toMatchObject({ seguro: 2250, voce: 150 })
  })
})
