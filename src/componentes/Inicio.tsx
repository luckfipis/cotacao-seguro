import { Cena } from '../cenas/Cena'
import { lerRespostas } from '../dominio/campos'
import { formatarCentavos } from '../dominio/dinheiro'
import { SEGUROS } from '../dominio/seguros'
import type { Pedidos } from '../estado/armazenamento'
import { enderecoDe } from '../estado/rota'

export function Inicio({ pedidos }: { pedidos: Pedidos }) {
  const itens = SEGUROS.map((seguro) => {
    const { rascunho, protecao } = pedidos[seguro.id]!
    const { respostas } = lerRespostas(seguro.campos, rascunho)
    return { seguro, rascunho, protecao, preco: respostas && seguro.cotar(respostas).preco(protecao) }
  })
  const prontos = itens.filter((item) => item.preco !== null)
  const total = prontos.reduce((soma, item) => soma + item.preco!, 0)

  return (
    <main className="inicio">
      <p className="marca">Abrigo</p>
      <h1 tabIndex={-1}>Veja quanto custa e quanto ainda sobra para você pagar</h1>
      <p className="intro">
        {prontos.length > 1 ? (
          <>
            Seus {prontos.length} seguros juntos: <strong>{formatarCentavos(total)} por mês</strong>.
          </>
        ) : (
          'Escolha um seguro. A cotação leva menos de um minuto e não pede seus dados pessoais.'
        )}
      </p>

      <ul className="rua">
        {itens.map(({ seguro, rascunho, protecao, preco }) => (
          <li key={seguro.id}>
            <a
              href={enderecoDe(seguro, preco === null ? 'dados' : 'resultado')}
              className={preco === null ? 'sem-cotacao' : undefined}
            >
              <Cena
                decorativa
                seguro={seguro}
                rascunho={rascunho}
                acesos={preco === null ? [] : protecao.coberturas}
              />
              <span className="rua-texto">
                <strong>{seguro.nome}</strong>
                <span>
                  {preco === null
                    ? seguro.chamada
                    : `Sua cotação: ${formatarCentavos(preco)} por mês`}
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>
      <Aviso />
    </main>
  )
}

export function Aviso() {
  return (
    <footer>
      Projeto de demonstração. A Abrigo não existe, e os preços e as regras foram inventados. As
      respostas ficam só neste navegador.
    </footer>
  )
}
