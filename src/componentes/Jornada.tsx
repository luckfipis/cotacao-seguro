import { useEffect, useState } from 'react'
import { Cena } from '../cenas/Cena'
import { lerRespostas } from '../dominio/campos'
import type { Cotacao, Protecao, Seguro, Situacao } from '../dominio/seguro'
import { pedidoVazio } from '../estado/armazenamento'
import type { Pedido } from '../estado/armazenamento'
import { ETAPAS, enderecoDe } from '../estado/rota'
import type { Etapa } from '../estado/rota'
import { EtapaDados } from './EtapaDados'
import { EtapaProtecao } from './EtapaProtecao'
import { EtapaResultado } from './EtapaResultado'
import { Aviso } from './Inicio'

interface Props {
  seguro: Seguro
  etapaPedida: Etapa
  pedido: Pedido
  aoMudar: (pedido: Pedido) => void
}

/** As três etapas de um seguro, qualquer que seja ele. */
export function Jornada({ seguro, etapaPedida, pedido, aoMudar }: Props) {
  const { rascunho, protecao } = pedido
  const { respostas } = lerRespostas(seguro.campos, rascunho)
  const cotacao = respostas && seguro.cotar(respostas)
  // Sem as respostas não há preço, então nenhum link pula a primeira etapa.
  const etapa = cotacao ? etapaPedida : 'dados'
  const [cobertura, setCobertura] = useState(seguro.protecaoInicial.coberturas.at(-1)!)

  useEffect(() => {
    if (etapa !== etapaPedida) location.replace(enderecoDe(seguro, etapa))
  }, [seguro, etapa, etapaPedida])

  const irPara = (nova: Etapa) => {
    location.hash = enderecoDe(seguro, nova)
  }
  const mudarProtecao = (novo: Partial<Protecao>) =>
    aoMudar({ ...pedido, protecao: { ...protecao, ...novo } })

  const nomes: Record<Etapa, string> = {
    dados: 'Perguntas',
    protecao: 'Proteção',
    resultado: 'Resultado',
  }

  return (
    <div className="pagina">
      <div className="lado-cena">
        <a className="marca" href="#" aria-label="Abrigo, página inicial">
          Abrigo
        </a>
        <Cena
          seguro={seguro}
          rascunho={rascunho}
          acesos={etapa === 'dados' ? [] : protecao.coberturas}
          destaque={etapa === 'resultado' ? cobertura : undefined}
        />
        <p className="legenda">
          {etapa === 'dados'
            ? 'Na próxima etapa, você escolhe o que fica aceso.'
            : 'Aceso está protegido. Apagado fica por sua conta.'}
        </p>
      </div>

      <main>
        <nav aria-label="Etapas">
          <ol className="etapas">
            {ETAPAS.map((item) => {
              const atual = item === etapa ? 'step' : undefined
              return (
                <li key={item}>
                  {cotacao ? (
                    <a href={enderecoDe(seguro, item)} aria-current={atual}>
                      {nomes[item]}
                    </a>
                  ) : (
                    <span aria-current={atual}>{nomes[item]}</span>
                  )}
                </li>
              )
            })}
          </ol>
        </nav>

        {etapa === 'dados' && (
          <EtapaDados
            seguro={seguro}
            rascunho={rascunho}
            aoMudar={(novo) => aoMudar({ ...pedido, rascunho: { ...rascunho, ...novo } })}
            aoContinuar={() => irPara('protecao')}
          />
        )}
        {cotacao && etapa === 'protecao' && (
          <EtapaProtecao
            seguro={seguro}
            cotacao={cotacao}
            protecao={protecao}
            aoMudar={mudarProtecao}
            aoVoltar={() => irPara('dados')}
            aoContinuar={() => irPara('resultado')}
          />
        )}
        {cotacao && etapa === 'resultado' && (
          <Resultado
            seguro={seguro}
            cotacao={cotacao}
            protecao={protecao}
            coberturaInicial={cobertura}
            aoMudarCobertura={setCobertura}
            aoIncluir={(nova) =>
              mudarProtecao({
                coberturas: seguro.coberturas
                  .map((c) => c.id)
                  .filter((id) => id === nova || protecao.coberturas.includes(id)),
              })
            }
            aoVoltar={() => irPara('protecao')}
            aoRecomecar={() => {
              aoMudar(pedidoVazio(seguro))
              irPara('dados')
            }}
          />
        )}
        <Aviso />
      </main>
    </div>
  )
}

interface PropsDoResultado {
  seguro: Seguro
  cotacao: Cotacao
  protecao: Protecao
  coberturaInicial: string
  aoMudarCobertura: (cobertura: string) => void
  aoIncluir: (cobertura: string) => void
  aoVoltar: () => void
  aoRecomecar: () => void
}

// O valor do simulador nasce junto com o resultado, porque depende das respostas.
function Resultado({ coberturaInicial, aoMudarCobertura, ...resto }: PropsDoResultado) {
  const [situacao, setSituacao] = useState<Situacao>(() => ({
    cobertura: coberturaInicial,
    prejuizo: resto.cotacao.exemplo(coberturaInicial).prejuizo,
    dias: 365,
  }))
  return (
    <EtapaResultado
      {...resto}
      situacao={situacao}
      aoMudarSituacao={(nova) => {
        setSituacao(nova)
        aoMudarCobertura(nova.cobertura)
      }}
    />
  )
}
