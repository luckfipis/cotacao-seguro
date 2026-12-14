import { formatarReais, lerReais } from './dinheiro'

/** O formulário do jeito que foi digitado, ainda sem conferir. */
export type Rascunho = Record<string, string>
export type Erros = Record<string, string>

interface Base {
  nome: string
  rotulo: string
  ajuda?: string
  /** Quando existe, o campo só aparece e só é conferido se devolver true. */
  aparece?: (rascunho: Rascunho) => boolean
}

export type Campo =
  | (Base & { tipo: 'escolha'; opcoes: { valor: string; nome: string }[]; erro: string })
  | (Base & { tipo: 'cep' })
  | (Base & { tipo: 'reais'; minimo: number; maximo: number; exemplo: string })
  | (Base & { tipo: 'idade'; minimo: number; maximo: number })

/** Respostas já conferidas. */
export interface Respostas {
  texto: (nome: string) => string
  numero: (nome: string) => number
}

export function formatarCep(texto: string): string {
  const numeros = texto.replace(/\D/g, '').slice(0, 8)
  return numeros.length > 5 ? `${numeros.slice(0, 5)}-${numeros.slice(5)}` : numeros
}

export const camposVisiveis = (campos: Campo[], rascunho: Rascunho) =>
  campos.filter((campo) => campo.aparece?.(rascunho) ?? true)

type Leitura = { valor: string | number } | { erro: string }

function lerCampo(campo: Campo, digitado: string): Leitura {
  switch (campo.tipo) {
    case 'escolha':
      return campo.opcoes.some((opcao) => opcao.valor === digitado)
        ? { valor: digitado }
        : { erro: campo.erro }

    case 'cep': {
      const cep = digitado.replace(/\D/g, '')
      if (cep.length !== 8) return { erro: 'O CEP tem 8 números.' }
      if (cep < '01000000') return { erro: 'Esse CEP não existe. Confira os números.' }
      return { valor: cep }
    }

    case 'reais': {
      const valor = lerReais(digitado)
      if (valor === null) return { erro: `Digite um valor em reais, como ${campo.exemplo}.` }
      if (valor < campo.minimo || valor > campo.maximo) {
        return {
          erro: `Digite um valor entre ${formatarReais(campo.minimo)} e ${formatarReais(campo.maximo)}.`,
        }
      }
      return { valor }
    }

    case 'idade': {
      const idade = /^\d{1,3}$/.test(digitado.trim()) ? Number(digitado) : NaN
      return idade >= campo.minimo && idade <= campo.maximo
        ? { valor: idade }
        : { erro: `Digite uma idade entre ${campo.minimo} e ${campo.maximo} anos.` }
    }
  }
}

export function lerRespostas(
  campos: Campo[],
  rascunho: Rascunho,
): { erros: Erros; respostas: Respostas | null } {
  const erros: Erros = {}
  const valores = new Map<string, string | number>()

  for (const campo of camposVisiveis(campos, rascunho)) {
    const leitura = lerCampo(campo, rascunho[campo.nome] ?? '')
    if ('erro' in leitura) erros[campo.nome] = leitura.erro
    else valores.set(campo.nome, leitura.valor)
  }
  if (Object.keys(erros).length) return { erros, respostas: null }

  return {
    erros,
    respostas: {
      texto: (nome) => String(valores.get(nome) ?? ''),
      numero: (nome) => Number(valores.get(nome) ?? 0),
    },
  }
}
