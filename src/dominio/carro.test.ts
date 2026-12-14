import { describe, expect, it } from 'vitest'
import { lerRespostas } from './campos'
import { carro } from './carro'
import type { Protecao } from './seguro'

const rascunho = { valor: '60.000', idade: '30', pernoite: 'garagem', cep: '06000-000' }
const cotar = (novo = {}) =>
  carro.cotar(lerRespostas(carro.campos, { ...rascunho, ...novo }).respostas!)

const completa: Protecao = { coberturas: carro.coberturas.map((c) => c.id), nivel: 'media' }
const dividir = (cobertura: string, prejuizo: number, protecao = completa) =>
  cotar().dividir({ cobertura, prejuizo, dias: 365 }, protecao)

describe('preço', () => {
  it('soma as proteções e aplica a região', () => {
    expect(cotar().preco(completa)).toBe(23650)
  })

  it('sobe para motorista com menos de 25 anos e para carro que dorme na rua', () => {
    const normal = cotar().preco(completa)
    expect(cotar({ idade: '24' }).preco(completa)).toBeGreaterThan(normal)
    expect(cotar({ idade: '25' }).preco(completa)).toBe(normal)
    expect(cotar({ pernoite: 'rua' }).preco(completa)).toBeGreaterThan(normal)
  })
})

describe('quanto o seguro paga', () => {
  it('desconta a franquia da batida', () => {
    expect(dividir('batida', 9000)).toMatchObject({ seguro: 5400, voce: 3600 })
  })

  it('não paga batida menor que a franquia', () => {
    expect(dividir('batida', 3600)).toMatchObject({ seguro: 0, voce: 3600 })
  })

  it('em perda total, paga o valor do carro sem franquia', () => {
    expect(dividir('batida', 44900)).toMatchObject({ voce: 3600 })
    expect(dividir('batida', 45000)).toMatchObject({ seguro: 60000, voce: 0 })
    expect(dividir('enchente', 50000)).toMatchObject({ seguro: 60000, voce: 0 })
  })

  it('em roubo, paga o valor do carro sem franquia', () => {
    expect(cotar().exemplo('roubo')).toEqual({ prejuizo: 60000, maximo: 60000 })
    expect(dividir('roubo', 60000)).toMatchObject({ seguro: 60000, voce: 0 })
  })

  it('paga o estrago no outro carro até o limite', () => {
    expect(dividir('terceiros', 6000)).toMatchObject({ seguro: 6000, voce: 0 })
    expect(dividir('terceiros', 70000)).toMatchObject({ seguro: 50000, voce: 20000 })
  })

  it('vidros têm franquia própria, menor', () => {
    expect(dividir('vidros', 1200)).toMatchObject({ seguro: 950, voce: 250 })
  })

  it('sem a proteção, até a perda total fica com a pessoa', () => {
    const basica: Protecao = { coberturas: ['batida'], nivel: 'media' }
    expect(dividir('enchente', 50000, basica)).toMatchObject({ seguro: 0, voce: 50000 })
  })

  it('o exemplo de batida cabe em carro barato', () => {
    const { prejuizo, maximo } = cotar({ valor: '15.000' }).exemplo('batida')
    expect(prejuizo).toBeLessThan(15000 * 0.75)
    expect(maximo).toBe(15000)
  })
})
