import type { Campo, Respostas } from './campos'
import { formatarReais } from './dinheiro'

export const NIVEIS = ['baixa', 'media', 'alta'] as const
export type Nivel = (typeof NIVEIS)[number]

export interface Protecao {
  coberturas: string[]
  nivel: Nivel
}

export interface Cobertura {
  id: string
  nome: string
  cobre: string
  naoCobre: string
  /** Uma situação do dia a dia, usada no simulador. */
  exemplo: string
}

export interface Situacao {
  cobertura: string
  prejuizo: number
  /** Dias desde a contratação. Só muda o resultado quando o seguro tem carência. */
  dias: number
}

export interface Divisao {
  seguro: number
  voce: number
  explicacao: string
}

/** Uma cotação já com as respostas da pessoa. */
export interface Cotacao {
  /** Preço por mês, em centavos. */
  preco: (protecao: Protecao) => number
  /** Valor inicial e maior valor do simulador. Iguais quando não dá para mudar. */
  exemplo: (cobertura: string) => { prejuizo: number; maximo: number }
  dividir: (situacao: Situacao, protecao: Protecao) => Divisao
}

/** O que cada seguro precisa ter. A tela conhece só isto. */
export interface Seguro {
  id: string
  nome: string
  chamada: string
  pergunta: string
  introducao: string
  /** Como chamar o valor do simulador. */
  nomeDoValor: string
  campos: Campo[]
  /** A primeira é sempre inclusa. */
  coberturas: Cobertura[]
  protecaoInicial: Protecao
  participacao: {
    nome: string
    ajuda: string
    niveis: Record<Nivel, { nome: string; regra: string }>
  }
  temCarencia: boolean
  cotar: (respostas: Respostas) => Cotacao
}

/** Pelo primeiro número do CEP. Valores inventados. */
const FATOR_DA_REGIAO = [1.1, 1.05, 1.1, 1, 1, 1, 1, 1, 0.95, 0.95]
export const fatorDaRegiao = (cep: string) => FATOR_DA_REGIAO[Number(cep[0])] ?? 1

export const FATOR_DO_NIVEL: Record<Nivel, number> = { baixa: 1.25, media: 1, alta: 0.8 }

export function semCobertura({ nome }: Cobertura, prejuizo: number): Divisao {
  return {
    seguro: 0,
    voce: prejuizo,
    explicacao: `Você não escolheu a proteção "${nome}". O valor fica todo com você.`,
  }
}

interface Regra {
  prejuizo: number
  limite: number
  franquia: number
  explicacao: string
}

/** O seguro paga o que passa da franquia, até o limite. */
export function dividirComFranquia({ prejuizo, limite, franquia, explicacao }: Regra): Divisao {
  const aPagar = prejuizo - franquia
  if (aPagar <= 0) {
    return {
      seguro: 0,
      voce: prejuizo,
      explicacao: `O valor não passa da franquia, de ${formatarReais(franquia)}. Por isso o seguro não paga.`,
    }
  }
  if (aPagar > limite) {
    return {
      seguro: limite,
      voce: prejuizo - limite,
      explicacao: `O seguro paga até ${formatarReais(limite)} nesta proteção. O que passa disso fica com você.`,
    }
  }
  return { seguro: aPagar, voce: franquia, explicacao }
}

export function acharCobertura(coberturas: Cobertura[], id: string): Cobertura {
  const cobertura = coberturas.find((c) => c.id === id)
  if (!cobertura) throw new Error(`Cobertura desconhecida: ${id}`)
  return cobertura
}
