import { describe, expect, it } from 'vitest'
import { lerRespostas } from './campos'
import { NIVEIS } from './seguro'
import { SEGUROS } from './seguros'

const exemplos: Record<string, Record<string, string>> = {
  casa: {
    tipo: 'apartamento',
    moradia: 'propria',
    cep: '20000-000',
    conteudo: '40.000',
    reconstrucao: '250.000',
  },
  carro: { valor: '60.000', idade: '30', pernoite: 'rua', cep: '20000-000' },
  saude: { idade: '30', quarto: 'individual', cep: '20000-000' },
}

// Regras que valem para qualquer seguro, inclusive os que forem criados depois.
describe.each(SEGUROS.map((seguro) => [seguro.nome, seguro] as const))('%s', (_, seguro) => {
  const cotacao = seguro.cotar(lerRespostas(seguro.campos, exemplos[seguro.id]!).respostas!)
  const ids = seguro.coberturas.map((c) => c.id)

  it('já começa com a proteção obrigatória e só com proteções que existem', () => {
    expect(seguro.protecaoInicial.coberturas).toContain(ids[0])
    expect(ids).toEqual(expect.arrayContaining(seguro.protecaoInicial.coberturas))
  })

  it('cada proteção a mais aumenta o preço', () => {
    const precos = ids.map((_, i) =>
      cotacao.preco({ coberturas: ids.slice(0, i + 1), nivel: 'media' }),
    )
    expect(precos).toEqual([...new Set(precos)].sort((a, b) => a - b))
  })

  it('nunca deixa parte do valor sem dono', () => {
    for (const nivel of NIVEIS) {
      for (const cobertura of ids) {
        const { maximo } = cotacao.exemplo(cobertura)
        for (let prejuizo = 100; prejuizo <= maximo; prejuizo += 300) {
          const { seguro: pago, voce } = cotacao.dividir(
            { cobertura, prejuizo, dias: 365 },
            { coberturas: ids, nivel },
          )
          // Pode passar do prejuízo na perda total, mas nunca faltar.
          expect(pago + voce).toBeGreaterThanOrEqual(prejuizo)
          expect(Math.min(pago, voce)).toBeGreaterThanOrEqual(0)
        }
      }
    }
  })
})
