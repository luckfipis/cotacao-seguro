import { formatarReais } from './dinheiro'
import { FATOR_DO_NIVEL, acharCobertura, fatorDaRegiao, semCobertura } from './seguro'
import type { Cobertura, Nivel, Seguro } from './seguro'

// Seguro fictício. Limites, taxas e regras foram inventados para demonstração.

const COPARTICIPACAO: Record<Nivel, { parte: number; teto: number }> = {
  baixa: { parte: 0, teto: 0 },
  media: { parte: 0.2, teto: 150 },
  alta: { parte: 0.4, teto: 300 },
}

const regraDaCoparticipacao = (nivel: Nivel) =>
  `Você paga ${COPARTICIPACAO[nivel].parte * 100}% de cada uso, no máximo ${formatarReais(COPARTICIPACAO[nivel].teto)}`

const coberturas: Cobertura[] = [
  {
    id: 'consultas',
    nome: 'Consultas',
    cobre: 'Médicos com hora marcada.',
    naoCobre: 'Médico fora da lista do plano.',
    exemplo: 'Fui ao médico com dor nas costas',
  },
  {
    id: 'exames',
    nome: 'Exames',
    cobre: 'Exames de sangue e de imagem pedidos por médico.',
    naoCobre: 'Exame sem pedido médico.',
    exemplo: 'Fiz um ultrassom da barriga',
  },
  {
    id: 'urgencia',
    nome: 'Urgência',
    cobre: 'Pronto-socorro, a qualquer hora.',
    naoCobre: 'Atendimento fora do Brasil.',
    exemplo: 'Caí e quebrei o braço',
  },
  {
    id: 'internacao',
    nome: 'Internação',
    cobre: 'Cirurgia marcada e dias no hospital.',
    naoCobre: 'Cirurgia só para estética.',
    exemplo: 'Operei o joelho',
  },
  {
    id: 'dentista',
    nome: 'Dentista',
    cobre: 'Limpeza, cárie e canal.',
    naoCobre: 'Clareamento e aparelho.',
    exemplo: 'Precisei tratar um canal',
  },
]

interface Valores {
  precoBase: number
  custo: number
  maximo: number
  carencia: number
}

const VALORES: Record<string, Valores> = {
  consultas: { precoBase: 90, custo: 350, maximo: 1_000, carencia: 30 },
  exames: { precoBase: 60, custo: 500, maximo: 4_000, carencia: 30 },
  urgencia: { precoBase: 70, custo: 2_400, maximo: 12_000, carencia: 1 },
  internacao: { precoBase: 140, custo: 16_000, maximo: 60_000, carencia: 180 },
  dentista: { precoBase: 25, custo: 1_100, maximo: 4_000, carencia: 90 },
}

/** Última idade da faixa e quanto ela multiplica o preço. */
const FAIXAS_DE_IDADE = [
  [18, 1],
  [23, 1.2],
  [28, 1.4],
  [33, 1.6],
  [38, 1.8],
  [43, 2.1],
  [48, 2.6],
  [53, 3.2],
  [58, 4],
  [Infinity, 5],
] as const

const fatorDaIdade = (idade: number) => FAIXAS_DE_IDADE.find(([ultima]) => idade <= ultima)![1]

const emDias = (dias: number) => (dias === 1 ? '1 dia' : `${dias} dias`)

export const saude: Seguro = {
  id: 'saude',
  nome: 'Saúde',
  chamada: 'Consultas, exames, urgência, internação e dentista.',
  pergunta: 'Para quem é o seguro?',
  introducao: 'São três respostas. Não perguntamos sobre doenças, nome nem CPF.',
  nomeDoValor: 'Conta',
  campos: [
    { tipo: 'idade', nome: 'idade', rotulo: 'Idade da pessoa', minimo: 0, maximo: 120 },
    {
      tipo: 'escolha',
      nome: 'quarto',
      rotulo: 'Se precisar ficar no hospital, o quarto é',
      erro: 'Escolha coletivo ou individual.',
      opcoes: [
        { valor: 'coletivo', nome: 'Coletivo' },
        { valor: 'individual', nome: 'Individual' },
      ],
    },
    { tipo: 'cep', nome: 'cep', rotulo: 'CEP' },
  ],
  coberturas,
  protecaoInicial: { coberturas: ['consultas', 'exames', 'urgencia'], nivel: 'media' },
  participacao: {
    nome: 'Coparticipação',
    ajuda:
      'É a parte que você paga cada vez que usa. Quanto maior, menor a mensalidade. Vale a pena para quem usa pouco.',
    niveis: {
      baixa: { nome: 'Sem', regra: 'Você só paga a mensalidade' },
      media: { nome: 'Média', regra: regraDaCoparticipacao('media') },
      alta: { nome: 'Alta', regra: regraDaCoparticipacao('alta') },
    },
  },
  temCarencia: true,

  cotar(respostas) {
    return {
      preco({ coberturas: escolhidas, nivel }) {
        const soma = escolhidas.reduce((total, id) => {
          const individual = id === 'internacao' && respostas.texto('quarto') === 'individual'
          return total + VALORES[id]!.precoBase * (individual ? 1.35 : 1)
        }, 0)
        const perfil =
          fatorDaIdade(respostas.numero('idade')) * fatorDaRegiao(respostas.texto('cep'))
        return Math.round(soma * perfil * FATOR_DO_NIVEL[nivel] * 100)
      },

      exemplo: (id) => ({ prejuizo: VALORES[id]!.custo, maximo: VALORES[id]!.maximo }),

      dividir({ cobertura: id, prejuizo, dias }, { coberturas: escolhidas, nivel }) {
        const cobertura = acharCobertura(coberturas, id)
        if (!escolhidas.includes(id)) return semCobertura(cobertura, prejuizo)

        const { carencia } = VALORES[id]!
        if (dias < carencia) {
          return {
            seguro: 0,
            voce: prejuizo,
            explicacao: `Ainda está na carência, que é o tempo de espera. "${cobertura.nome}" começa a valer depois de ${emDias(carencia)}.`,
          }
        }

        const { parte, teto } = COPARTICIPACAO[nivel]
        const voce = Math.min(teto, Math.round(prejuizo * parte))
        return {
          seguro: prejuizo - voce,
          voce,
          explicacao: parte
            ? `Esta é a sua coparticipação: ${parte * 100}% de cada uso, no máximo ${formatarReais(teto)}.`
            : 'Sem coparticipação, você só paga a mensalidade.',
        }
      },
    }
  },
}
