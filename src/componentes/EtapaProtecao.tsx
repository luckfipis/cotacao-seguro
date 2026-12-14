import { formatarCentavos, formatarReais } from '../dominio/dinheiro'
import { NIVEIS } from '../dominio/seguro'
import type { Cobertura, Cotacao, Protecao, Seguro } from '../dominio/seguro'

interface Props {
  seguro: Seguro
  cotacao: Cotacao
  protecao: Protecao
  aoMudar: (novo: Partial<Protecao>) => void
  aoVoltar: () => void
  aoContinuar: () => void
}

export function EtapaProtecao(props: Props) {
  const { seguro, cotacao, protecao, aoMudar, aoVoltar, aoContinuar } = props
  const { participacao, coberturas } = seguro

  const alternar = (id: string) =>
    aoMudar({
      coberturas: coberturas
        .map((c) => c.id)
        .filter((outro) => protecao.coberturas.includes(outro) !== (outro === id)),
    })

  return (
    <form
      onSubmit={(evento) => {
        evento.preventDefault()
        aoContinuar()
      }}
    >
      <h1 tabIndex={-1}>O que você quer proteger?</h1>
      <p className="intro">O que você escolher acende no desenho.</p>

      <fieldset>
        <legend>Proteções</legend>
        <ul className="coberturas">
          {coberturas.map((cobertura, i) => (
            <ItemDeCobertura
              key={cobertura.id}
              cobertura={cobertura}
              obrigatoria={i === 0}
              escolhida={protecao.coberturas.includes(cobertura.id)}
              valor={cotacao.exemplo(cobertura.id).prejuizo}
              nomeDoValor={seguro.nomeDoValor}
              suaParte={
                cotacao.dividir(
                  {
                    cobertura: cobertura.id,
                    prejuizo: cotacao.exemplo(cobertura.id).prejuizo,
                    dias: 365,
                  },
                  protecao,
                ).voce
              }
              aoAlternar={() => alternar(cobertura.id)}
            />
          ))}
        </ul>
      </fieldset>

      <fieldset aria-describedby="ajuda-participacao">
        <legend>{participacao.nome}</legend>
        <p id="ajuda-participacao" className="ajuda">
          {participacao.ajuda}
        </p>
        <div className="niveis">
          {NIVEIS.map((nivel) => (
            <label key={nivel} className="nivel">
              <input
                type="radio"
                name="nivel"
                checked={protecao.nivel === nivel}
                onChange={() => aoMudar({ nivel })}
              />
              <strong>{participacao.niveis[nivel].nome}</strong>
              <span>{participacao.niveis[nivel].regra}</span>
              <span className="preco-do-nivel">
                {formatarCentavos(cotacao.preco({ ...protecao, nivel }))} por mês
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="barra">
        <p className="preco" aria-live="polite">
          <strong>{formatarCentavos(cotacao.preco(protecao))}</strong> por mês
        </p>
        <button type="button" className="secundario" onClick={aoVoltar}>
          Voltar
        </button>
        <button className="principal">Ver resultado</button>
      </div>
    </form>
  )
}

interface PropsDoItem {
  cobertura: Cobertura
  obrigatoria: boolean
  escolhida: boolean
  valor: number
  nomeDoValor: string
  suaParte: number
  aoAlternar: () => void
}

function ItemDeCobertura(props: PropsDoItem) {
  const { cobertura, obrigatoria, escolhida, valor, nomeDoValor, suaParte, aoAlternar } = props
  const id = `cobertura-${cobertura.id}`

  return (
    <li className="cobertura">
      <input
        type="checkbox"
        id={id}
        checked={escolhida}
        disabled={obrigatoria}
        onChange={aoAlternar}
        aria-describedby={`${id}-texto`}
      />
      <div>
        <label htmlFor={id}>
          {cobertura.nome}
          {obrigatoria && <span className="inclusa"> (sempre inclusa)</span>}
        </label>
        <div id={`${id}-texto`}>
          <p>{cobertura.cobre}</p>
          <p className="nao-cobre">
            <strong>Não cobre:</strong> {cobertura.naoCobre}
          </p>
          <p className="exemplo">
            {cobertura.exemplo}. {nomeDoValor} de {formatarReais(valor)}.{' '}
            <strong>
              {suaParte ? `Você paga ${formatarReais(suaParte)}.` : 'Você não paga nada.'}
            </strong>
          </p>
        </div>
      </div>
    </li>
  )
}
