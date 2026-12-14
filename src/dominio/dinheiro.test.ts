import { expect, it } from 'vitest'
import { formatarCentavos, formatarReais, lerReais } from './dinheiro'

// O Intl usa um espaço especial depois de R$.
const limpar = (texto: string) => texto.replace(/\s/g, ' ')

it.each([
  ['40000', 40000],
  ['40.000', 40000],
  ['R$ 40.000,00', 40000],
  [' 1.250.000 ', 1250000],
  ['999,90', 999],
])('entende %s', (texto, valor) => {
  expect(lerReais(texto)).toBe(valor)
})

it.each(['', 'abc', '40.00', '1,000,000', '-500', '4 mil'])('não adivinha o valor de "%s"', (texto) => {
  expect(lerReais(texto)).toBeNull()
})

it('mostra no formato brasileiro', () => {
  expect(limpar(formatarReais(40000))).toBe('R$ 40.000')
  expect(limpar(formatarCentavos(6994))).toBe('R$ 69,94')
})
