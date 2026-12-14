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

const LIMITE_DE_TERCEIROS = 50_000
/** A partir desta parte do valor do carro, consertar não compensa. */
const PERDA_TOTAL = 0.75

const FRANQUIA: Record<Nivel, { parteDoCarro: number; vidros: number }> = {
  baixa: { parteDoCarro: 0.03, vidros: 150 },
  media: { parteDoCarro: 0.06, vidros: 250 },
  alta: { parteDoCarro: 0.09, vidros: 400 },
}

const regraDaFranquia = (nivel: Nivel) =>
  `Você paga ${Math.round(FRANQUIA[nivel].parteDoCarro * 100)}% do valor do carro, ou ${formatarReais(FRANQUIA[nivel].vidros)} em vidros`

const coberturas: Cobertura[] = [
  {
    id: 'batida',
    nome: 'Batida',
    cobre: 'O conserto do seu carro depois de uma batida.',
    naoCobre: 'Desgaste, pneu furado e motorista sem habilitação.',
    exemplo: 'Bati em um poste',
  },
  {
    id: 'roubo',
    nome: 'Roubo',
    cobre: 'O valor do carro, se levarem e ele não for encontrado.',
    naoCobre: 'Objetos que estavam dentro do carro.',
    exemplo: 'Levaram o carro',
  },
  {
    id: 'terceiros',
    nome: 'Outro carro',
    cobre: 'O estrago que você causar no carro de outra pessoa.',
    naoCobre: 'O conserto do seu próprio carro.',
    exemplo: 'Bati no carro da frente',
  },
  {
    id: 'enchente',
    nome: 'Enchente',
    cobre: 'Estragos de enchente, granizo e queda de árvore.',
    naoCobre: 'Entrar de propósito em rua alagada.',
    exemplo: 'A água subiu com o carro parado',
  },
  {
    id: 'vidros',
    nome: 'Vidros',
    cobre: 'Para-brisa, janelas, faróis e retrovisores.',
    naoCobre: 'Riscos e película.',
    exemplo: 'Uma pedra trincou o para-brisa',
  },
]

function fatorDaIdade(idade: number): number {
  if (idade < 25) return 1.5
  return idade > 65 ? 1.15 : 1
}

export const carro: Seguro = {
  id: 'carro',
  nome: 'Carro',
  chamada: 'Batida, roubo, enchente, vidros e o carro dos outros.',
  pergunta: 'Como é o seu carro?',
  introducao: 'São quatro respostas. Não pedimos placa, nome nem CPF.',
  nomeDoValor: 'Prejuízo',
  campos: [
    {
      tipo: 'reais',
      nome: 'valor',
      rotulo: 'Quanto vale o carro, em reais',
      ajuda: 'Use o preço de um igual ao seu, do mesmo ano.',
      minimo: 15_000,
      maximo: 400_000,
      exemplo: '60.000',
    },
    {
      tipo: 'idade',
      nome: 'idade',
      rotulo: 'Idade de quem mais dirige',
      minimo: 18,
      maximo: 99,
    },
    {
      tipo: 'escolha',
      nome: 'pernoite',
      rotulo: 'Onde o carro dorme',
      erro: 'Escolha garagem ou rua.',
      opcoes: [
        { valor: 'garagem', nome: 'Garagem' },
        { valor: 'rua', nome: 'Rua' },
      ],
    },
    { tipo: 'cep', nome: 'cep', rotulo: 'CEP de onde ele dorme' },
  ],
  coberturas,
  protecaoInicial: { coberturas: ['batida', 'roubo', 'terceiros'], nivel: 'media' },
  participacao: {
    nome: 'Franquia',
    ajuda:
      'É a parte do conserto que fica com você. Não é cobrada em roubo, perda total nem no conserto do outro carro.',
    niveis: {
      baixa: { nome: 'Baixa', regra: regraDaFranquia('baixa') },
      media: { nome: 'Média', regra: regraDaFranquia('media') },
      alta: { nome: 'Alta', regra: regraDaFranquia('alta') },
    },
  },
  temCarencia: false,

  cotar(respostas) {
    const valor = respostas.numero('valor')
    const arredondar = (numero: number) => Math.round(numero / 100) * 100

    return {
      preco({ coberturas: escolhidas, nivel }) {
        const fator = FATOR_DO_NIVEL[nivel]
        const porAno: Record<string, number> = {
          batida: valor * 0.018 * fator,
          roubo: valor * (respostas.texto('pernoite') === 'rua' ? 0.016 : 0.012),
          terceiros: 300,
          enchente: valor * 0.004 * fator,
          vidros: 240 * fator,
        }
        const soma = escolhidas.reduce((total, id) => total + porAno[id]!, 0)
        const perfil =
          fatorDaIdade(respostas.numero('idade')) * fatorDaRegiao(respostas.texto('cep'))
        return Math.round((soma * perfil * 100) / 12)
      },

      exemplo(id) {
        switch (id) {
          case 'roubo':
            return { prejuizo: valor, maximo: valor }
          case 'terceiros':
            return { prejuizo: 6_000, maximo: 80_000 }
          case 'vidros':
            return { prejuizo: 1_200, maximo: 6_000 }
          default:
            return { prejuizo: arredondar(valor * (id === 'batida' ? 0.15 : 0.3)), maximo: valor }
        }
      },

      dividir({ cobertura: id, prejuizo }, { coberturas: escolhidas, nivel }) {
        if (!escolhidas.includes(id)) return semCobertura(acharCobertura(coberturas, id), prejuizo)

        if (id === 'roubo') {
          return {
            seguro: valor,
            voce: 0,
            explicacao: `Roubo não tem franquia. O seguro paga o valor do carro, ${formatarReais(valor)}.`,
          }
        }
        if (id === 'terceiros') {
          return dividirComFranquia({
            prejuizo,
            limite: LIMITE_DE_TERCEIROS,
            franquia: 0,
            explicacao: `O conserto do outro carro não tem franquia. O seguro paga até ${formatarReais(LIMITE_DE_TERCEIROS)}.`,
          })
        }
        if (id === 'vidros') {
          const franquia = FRANQUIA[nivel].vidros
          return dividirComFranquia({
            prejuizo,
            limite: valor,
            franquia,
            explicacao: `Vidros têm uma franquia própria, de ${formatarReais(franquia)}.`,
          })
        }
        if (prejuizo >= valor * PERDA_TOTAL) {
          return {
            seguro: valor,
            voce: 0,
            explicacao: `O conserto passa de 75% do valor do carro. Isso é perda total: o seguro paga o carro inteiro, ${formatarReais(valor)}, sem franquia.`,
          }
        }
        const franquia = Math.round(valor * FRANQUIA[nivel].parteDoCarro)
        return dividirComFranquia({
          prejuizo,
          limite: valor,
          franquia,
          explicacao: `Sua franquia é sempre ${formatarReais(franquia)}, seja qual for o tamanho do conserto.`,
        })
      },
    }
  },
}
