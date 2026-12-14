import { describe, expect, it } from 'vitest'
import { formatarCep, lerRespostas } from './campos'
import type { Campo } from './campos'

const campos: Campo[] = [
  {
    tipo: 'escolha',
    nome: 'moradia',
    rotulo: 'O imóvel é',
    erro: 'Escolha.',
    opcoes: [
      { valor: 'propria', nome: 'Próprio' },
      { valor: 'alugada', nome: 'Alugado' },
    ],
  },
  { tipo: 'cep', nome: 'cep', rotulo: 'CEP' },
  { tipo: 'idade', nome: 'idade', rotulo: 'Idade', minimo: 18, maximo: 99 },
  {
    tipo: 'reais',
    nome: 'obra',
    rotulo: 'Obra',
    minimo: 50_000,
    maximo: 2_000_000,
    exemplo: '250.000',
    aparece: (rascunho) => rascunho.moradia === 'propria',
  },
]
const certo = { moradia: 'propria', cep: '06000-000', idade: '30', obra: '250.000' }
const errosDe = (novo: Record<string, string>) => lerRespostas(campos, { ...certo, ...novo }).erros

it('formata o CEP enquanto a pessoa digita', () => {
  expect(formatarCep('06')).toBe('06')
  expect(formatarCep('060001')).toBe('06000-1')
  expect(formatarCep('06000-123999')).toBe('06000-123')
  expect(formatarCep('abc')).toBe('')
})

describe('ler respostas', () => {
  it('entrega os valores prontos para usar', () => {
    const { erros, respostas } = lerRespostas(campos, certo)
    expect(erros).toEqual({})
    expect(respostas?.texto('cep')).toBe('06000000')
    expect(respostas?.numero('obra')).toBe(250000)
  })

  it('aponta todos os campos vazios de uma vez', () => {
    const { erros, respostas } = lerRespostas(campos, {})
    expect(respostas).toBeNull()
    expect(Object.keys(erros)).toEqual(['moradia', 'cep', 'idade'])
  })

  it('não confere campo escondido', () => {
    expect(errosDe({ moradia: 'alugada', obra: 'xx' })).toEqual({})
  })

  it.each([
    ['moradia', 'emprestada'],
    ['cep', '0600'],
    ['cep', '00000-000'],
    ['idade', '17'],
    ['idade', '100'],
    ['idade', 'trinta'],
    ['idade', '-20'],
    ['obra', '49.999'],
    ['obra', '2.000.001'],
    ['obra', '25.00'],
  ])('recusa %s com "%s"', (nome, valor) => {
    expect(Object.keys(errosDe({ [nome]: valor }))).toEqual([nome])
  })
})
