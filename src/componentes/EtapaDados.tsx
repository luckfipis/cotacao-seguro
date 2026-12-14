import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { camposVisiveis, formatarCep, lerRespostas } from '../dominio/campos'
import type { Campo, Rascunho } from '../dominio/campos'
import { lerReais } from '../dominio/dinheiro'
import type { Seguro } from '../dominio/seguro'
import { Opcoes, Texto } from './Entradas'

interface Props {
  seguro: Seguro
  rascunho: Rascunho
  aoMudar: (novo: Rascunho) => void
  aoContinuar: () => void
}

const numero = new Intl.NumberFormat('pt-BR')

export function EtapaDados({ seguro, rascunho, aoMudar, aoContinuar }: Props) {
  const formulario = useRef<HTMLFormElement>(null)
  const [tentativas, setTentativas] = useState(0)
  const { respostas, erros } = lerRespostas(seguro.campos, rascunho)

  useEffect(() => {
    if (tentativas) formulario.current?.querySelector<HTMLElement>('[data-erro] input')?.focus()
  }, [tentativas])

  function enviar(evento: FormEvent) {
    evento.preventDefault()
    if (respostas) aoContinuar()
    else setTentativas(tentativas + 1)
  }

  return (
    <form ref={formulario} onSubmit={enviar} noValidate>
      <h1 tabIndex={-1}>{seguro.pergunta}</h1>
      <p className="intro">{seguro.introducao}</p>

      {camposVisiveis(seguro.campos, rascunho).map((campo) => (
        <Entrada
          key={campo.nome}
          campo={campo}
          valor={rascunho[campo.nome] ?? ''}
          // Só reclama depois que a pessoa tenta continuar.
          erro={tentativas ? erros[campo.nome] : undefined}
          aoMudar={(valor) => aoMudar({ [campo.nome]: valor })}
        />
      ))}

      <div className="barra">
        <button className="principal">Escolher a proteção</button>
      </div>
    </form>
  )
}

interface PropsDaEntrada {
  campo: Campo
  valor: string
  erro?: string
  aoMudar: (valor: string) => void
}

function Entrada({ campo, valor, erro, aoMudar }: PropsDaEntrada) {
  const comum = { rotulo: campo.rotulo, ajuda: campo.ajuda, erro }

  switch (campo.tipo) {
    case 'escolha':
      return <Opcoes {...comum} opcoes={campo.opcoes} valor={valor} aoMudar={aoMudar} />
    case 'cep':
      return (
        <Texto
          {...comum}
          inputMode="numeric"
          autoComplete="postal-code"
          placeholder="00000-000"
          value={valor}
          onChange={(e) => aoMudar(formatarCep(e.target.value))}
        />
      )
    case 'idade':
      return (
        <Texto
          {...comum}
          inputMode="numeric"
          maxLength={3}
          value={valor}
          onChange={(e) => aoMudar(e.target.value)}
        />
      )
    case 'reais':
      return (
        <Texto
          {...comum}
          inputMode="numeric"
          placeholder={campo.exemplo}
          value={valor}
          onChange={(e) => aoMudar(e.target.value)}
          onBlur={() => {
            const lido = lerReais(valor)
            if (lido !== null) aoMudar(numero.format(lido))
          }}
        />
      )
  }
}
