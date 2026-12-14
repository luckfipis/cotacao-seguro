import { formatarReais } from './dinheiro'
import {
  FATOR_DO_NIVEL,
  acharCobertura,
  dividirComFranquia,
  fatorDaRegiao,
  semCobertura,
} from './seguro'
import type { Cobertura, Nivel, Seguro } from './seguro'

// Seguro fictício. Limites, taxas e regras foram inventados para demonstração.

const PRECO_MINIMO = 1200

const FRANQUIA: Record<Nivel, { parte: number; minimo: number }> = {
  baixa: { parte: 0.1, minimo: 200 },
  media: { parte: 0.2, minimo: 400 },
  alta: { parte: 0.3, minimo: 800 },
}

const regraDaFranquia = (nivel: Nivel) =>
  `Você paga ${FRANQUIA[nivel].parte * 100}%, no mínimo ${formatarReais(FRANQUIA[nivel].minimo)}`

const coberturas: Cobertura[] = [
  {
    id: 'incendio',
    nome: 'Incêndio',
    cobre: 'Estragos de fogo, fumaça e explosão.',
    naoCobre: 'Fogo causado de propósito por quem mora na casa.',
    exemplo: 'Fogo na cozinha',
  },
  {
    id: 'roubo',
    nome: 'Roubo',
    cobre: 'O que for levado com arrombamento ou ameaça.',
    naoCobre: 'Coisas que sumiram sem sinal de arrombamento.',
    exemplo: 'Levaram a TV e o notebook',
  },
  {
    id: 'eletricos',
    nome: 'Danos elétricos',
    cobre: 'Aparelhos queimados por raio ou pico de energia.',
    naoCobre: 'Aparelho que parou por idade ou desgaste.',
    exemplo: 'Um raio queimou a geladeira',
  },
  {
    id: 'vidros',
    nome: 'Vidros',
    cobre: 'Janelas, portas e espelhos quebrados.',
    naoCobre: 'Riscos e manchas.',
    exemplo: 'A bola quebrou a janela',
  },
  {
    id: 'agua',
    nome: 'Vazamento',
    cobre: 'Estragos causados por cano que estourou.',
    naoCobre: 'Infiltração antiga e mofo.',
    exemplo: 'Um cano estourou na parede',
  },
]

const PREJUIZO: Record<string, number> = {
  incendio: 18_000,
  roubo: 6_500,
  eletricos: 3_200,
  vidros: 700,
  agua: 4_800,
}

/** Quanto custa por ano cada real de limite. */
const TAXA: Record<string, number> = {
  incendio: 0.0006,
  roubo: 0.006,
  eletricos: 0.02,
  vidros: 0.015,
  agua: 0.012,
}

export const casa: Seguro = {
  id: 'casa',
  nome: 'Casa',
  chamada: 'Fogo, roubo, raio, vidro quebrado e vazamento.',
  pergunta: 'Como é a sua casa?',
  introducao: 'São poucas respostas. Não pedimos nome, CPF nem telefone.',
  nomeDoValor: 'Prejuízo',
  campos: [
    {
      tipo: 'escolha',
      nome: 'tipo',
      rotulo: 'Onde você mora',
      erro: 'Escolha casa ou apartamento.',
      opcoes: [
        { valor: 'casa', nome: 'Casa' },
        { valor: 'apartamento', nome: 'Apartamento' },
      ],
    },
    {
      tipo: 'escolha',
      nome: 'moradia',
      rotulo: 'O imóvel é',
      erro: 'Escolha se é próprio ou alugado.',
      opcoes: [
        { valor: 'propria', nome: 'Próprio' },
        { valor: 'alugada', nome: 'Alugado' },
      ],
    },
    { tipo: 'cep', nome: 'cep', rotulo: 'CEP' },
    {
      tipo: 'reais',
      nome: 'conteudo',
      rotulo: 'Quanto vale o que tem dentro, em reais',
      ajuda: 'Some móveis, aparelhos e roupas. Pode ser aproximado.',
      minimo: 5_000,
      maximo: 500_000,
      exemplo: '40.000',
    },
    {
      tipo: 'reais',
      nome: 'reconstrucao',
      rotulo: 'Quanto custaria construir de novo, em reais',
      ajuda: 'É o custo da obra, sem contar o terreno.',
      minimo: 50_000,
      maximo: 2_000_000,
      exemplo: '250.000',
      aparece: (rascunho) => rascunho.moradia === 'propria',
    },
  ],
  coberturas,
  protecaoInicial: { coberturas: ['incendio', 'roubo', 'eletricos'], nivel: 'media' },
  participacao: {
    nome: 'Franquia',
    ajuda:
      'É a parte do prejuízo que fica com você. Quanto maior a franquia, menor a mensalidade. Incêndio não tem franquia.',
    niveis: {
      baixa: { nome: 'Baixa', regra: regraDaFranquia('baixa') },
      media: { nome: 'Média', regra: regraDaFranquia('media') },
      alta: { nome: 'Alta', regra: regraDaFranquia('alta') },
    },
  },
  temCarencia: false,

  cotar(respostas) {
    const conteudo = respostas.numero('conteudo')
    const limites: Record<string, number> = {
      incendio: respostas.numero('reconstrucao') + conteudo,
      roubo: conteudo,
      eletricos: Math.max(3000, Math.round(conteudo * 0.2)),
      vidros: 3000,
      agua: Math.max(3000, Math.round(conteudo * 0.3)),
    }

    return {
      preco({ coberturas: escolhidas, nivel }) {
        const porAno = escolhidas.reduce((total, id) => {
          const fator = id === 'incendio' ? 1 : FATOR_DO_NIVEL[nivel]
          return total + limites[id]! * TAXA[id]! * fator
        }, 0)
        const fatorDoTipo = respostas.texto('tipo') === 'apartamento' ? 0.85 : 1
        const fator = fatorDaRegiao(respostas.texto('cep')) * fatorDoTipo
        return Math.max(PRECO_MINIMO, Math.round((porAno * fator * 100) / 12))
      },

      exemplo: (id) => ({ prejuizo: PREJUIZO[id]!, maximo: PREJUIZO[id]! * 5 }),

      dividir({ cobertura: id, prejuizo }, { coberturas: escolhidas, nivel }) {
        if (!escolhidas.includes(id)) return semCobertura(acharCobertura(coberturas, id), prejuizo)
        const limite = limites[id]!
        if (id === 'incendio') {
          return dividirComFranquia({
            prejuizo,
            limite,
            franquia: 0,
            explicacao: `Incêndio não tem franquia. O seguro paga tudo, até ${formatarReais(limite)}.`,
          })
        }
        const { parte, minimo } = FRANQUIA[nivel]
        return dividirComFranquia({
          prejuizo,
          limite,
          franquia: Math.max(minimo, Math.round(prejuizo * parte)),
          explicacao: `Esta é a sua franquia: ${parte * 100}% do prejuízo, no mínimo ${formatarReais(minimo)}.`,
        })
      },
    }
  },
}
