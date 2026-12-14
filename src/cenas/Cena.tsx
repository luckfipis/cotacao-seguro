import type { Rascunho } from '../dominio/campos'
import type { Seguro } from '../dominio/seguro'
import { CenaCarro } from './CenaCarro'
import { CenaCasa } from './CenaCasa'
import { CenaSaude } from './CenaSaude'
import { LuzesDaCena } from './Parte'
import type { Luzes } from './Parte'

interface Props extends Luzes {
  seguro: Seguro
  rascunho: Rascunho
  /** Na página inicial o desenho é só enfeite: o link já tem nome. */
  decorativa?: boolean
}

// O chão fica na mesma altura em todas, para os desenhos dividirem a mesma rua.
const AREA: Record<string, string> = {
  casa: '40 62 400 420',
  carro: '36 62 500 420',
  saude: '90 62 360 420',
}

export function Cena({ seguro, rascunho, acesos, destaque, decorativa }: Props) {
  const nomes = seguro.coberturas.filter((c) => acesos.includes(c.id)).map((c) => c.nome)
  const descricao = nomes.length
    ? `Desenho de ${seguro.nome.toLowerCase()}. Aceso: ${nomes.join(', ')}.`
    : `Desenho de ${seguro.nome.toLowerCase()}, com tudo apagado.`
  const acessibilidade = decorativa
    ? { 'aria-hidden': true }
    : { role: 'img', 'aria-label': descricao }

  return (
    <svg
      className={`cena cena-${seguro.id}`}
      viewBox={AREA[seguro.id]}
      // Na rua, todos encostam no chão, seja qual for a largura da tela.
      preserveAspectRatio={decorativa ? 'xMidYMax meet' : undefined}
      {...acessibilidade}
    >
      <LuzesDaCena value={{ acesos, destaque }}>
        {seguro.id === 'casa' && <CenaCasa apartamento={rascunho.tipo === 'apartamento'} />}
        {seguro.id === 'carro' && <CenaCarro />}
        {seguro.id === 'saude' && <CenaSaude />}
      </LuzesDaCena>
      <rect className="sombra" x="0" y="476" width="560" height="6" />
    </svg>
  )
}
