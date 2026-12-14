import { useRef } from 'react'
import { formatarCentavos, formatarReais } from '../dominio/dinheiro'
import type { Cotacao, Protecao, Seguro, Situacao } from '../dominio/seguro'

interface Props {
  seguro: Seguro
  cotacao: Cotacao
  protecao: Protecao
  situacao: Situacao
  aoMudarSituacao: (nova: Situacao) => void
  aoIncluir: (cobertura: string) => void
  aoVoltar: () => void
  aoRecomecar: () => void
}

const lista = new Intl.ListFormat('pt-BR')
const emDias = (dias: number) => (dias === 1 ? '1 dia' : `${dias} dias`)

export function EtapaResultado(props: Props) {
  const { seguro, cotacao, protecao, situacao, aoMudarSituacao } = props
  const tituloDoSimulador = useRef<HTMLHeadingElement>(null)

  const { cobertura, prejuizo, dias } = situacao
  const { maximo, prejuizo: inicial } = cotacao.exemplo(cobertura)
  const divisao = cotacao.dividir(situacao, protecao)
  const { nome, niveis } = seguro.participacao
  const escolhidas = seguro.coberturas.filter((c) => protecao.coberturas.includes(c.id))

  return (
    <div>
      <h1 tabIndex={-1}>{formatarCentavos(cotacao.preco(protecao))} por mês</h1>
      <p className="intro">
        Inclui {lista.format(escolhidas.map((c) => c.nome.toLowerCase()))}. {nome}:{' '}
        {niveis[protecao.nivel].nome.toLowerCase()}.
      </p>

      <section className="simulador" aria-labelledby="titulo-simulador">
        <h2 id="titulo-simulador" ref={tituloDoSimulador} tabIndex={-1}>
          E se acontecer?
        </h2>
        <fieldset>
          <legend>Escolha uma situação</legend>
          <div className="situacoes">
            {seguro.coberturas.map(({ id, exemplo }) => (
              <label key={id} className="opcao">
                <input
                  type="radio"
                  name="situacao"
                  checked={cobertura === id}
                  onChange={() =>
                    aoMudarSituacao({
                      ...situacao,
                      cobertura: id,
                      prejuizo: cotacao.exemplo(id).prejuizo,
                    })
                  }
                />
                {exemplo}
              </label>
            ))}
          </div>
        </fieldset>

        {inicial === maximo ? (
          <p className="regua">
            {seguro.nomeDoValor} de <strong>{formatarReais(prejuizo)}</strong>
          </p>
        ) : (
          <Regua
            rotulo={`${seguro.nomeDoValor} de`}
            texto={formatarReais(prejuizo)}
            minimo={100}
            maximo={maximo}
            passo={100}
            valor={prejuizo}
            aoMudar={(novo) => aoMudarSituacao({ ...situacao, prejuizo: novo })}
          />
        )}
        {seguro.temCarencia && (
          <Regua
            rotulo="Tempo desde que contratou:"
            texto={emDias(dias)}
            minimo={0}
            maximo={365}
            passo={1}
            valor={dias}
            aoMudar={(novo) => aoMudarSituacao({ ...situacao, dias: novo })}
          />
        )}

        <div className="divisao">
          <div className="divisao-barra" aria-hidden="true">
            {divisao.seguro > 0 && (
              <span className="parte-seguro" style={{ flexGrow: divisao.seguro }} />
            )}
            {divisao.voce > 0 && <span className="parte-voce" style={{ flexGrow: divisao.voce }} />}
          </div>
          <dl>
            <div>
              <dt className="do-seguro">O seguro paga</dt>
              <dd>{formatarReais(divisao.seguro)}</dd>
            </div>
            <div>
              <dt className="de-voce">Você paga</dt>
              <dd>{formatarReais(divisao.voce)}</dd>
            </div>
          </dl>
          <p>{divisao.explicacao}</p>
          {!protecao.coberturas.includes(cobertura) && (
            <button
              className="secundario"
              onClick={() => {
                props.aoIncluir(cobertura)
                // Este botão vai sumir; o teclado continua no título.
                tituloDoSimulador.current?.focus({ preventScroll: true })
              }}
            >
              Incluir esta proteção
            </button>
          )}
        </div>
      </section>

      <div className="barra solta">
        <button className="principal" onClick={props.aoVoltar}>
          Mudar a proteção
        </button>
        <button className="secundario" onClick={props.aoRecomecar}>
          Refazer
        </button>
        <a className="secundario" href="#">
          Ver outros seguros
        </a>
      </div>
    </div>
  )
}

interface PropsDaRegua {
  rotulo: string
  texto: string
  minimo: number
  maximo: number
  passo: number
  valor: number
  aoMudar: (valor: number) => void
}

function Regua({ rotulo, texto, minimo, maximo, passo, valor, aoMudar }: PropsDaRegua) {
  return (
    <label className="regua">
      {rotulo} <strong>{texto}</strong>
      <input
        type="range"
        aria-valuetext={texto}
        min={minimo}
        max={maximo}
        step={passo}
        value={valor}
        onChange={(e) => aoMudar(Number(e.target.value))}
      />
    </label>
  )
}
