const reais = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  maximumFractionDigits: 0,
})
const comCentavos = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export const formatarReais = (valor: number) => reais.format(valor)
export const formatarCentavos = (centavos: number) => comCentavos.format(centavos / 100)

/** Lê o que a pessoa digitou. Na dúvida devolve null, em vez de adivinhar. */
export function lerReais(texto: string): number | null {
  const limpo = texto.replace(/R\$/i, '').trim()
  const valido = /^(\d+|\d{1,3}(\.\d{3})+)(,\d{0,2})?$/.test(limpo)
  return valido ? Number(limpo.split(',')[0]!.replaceAll('.', '')) : null
}
