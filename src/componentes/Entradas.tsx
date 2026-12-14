import { useId } from 'react'
import type { InputHTMLAttributes } from 'react'

interface PropsDoTexto extends InputHTMLAttributes<HTMLInputElement> {
  rotulo: string
  ajuda?: string
  erro?: string
}

export function Texto({ rotulo, ajuda, erro, ...input }: PropsDoTexto) {
  const id = useId()
  const descricoes = [ajuda && `${id}-ajuda`, erro && `${id}-erro`].filter(Boolean).join(' ')
  return (
    <div className="campo" data-erro={erro ? true : undefined}>
      <label htmlFor={id}>{rotulo}</label>
      {ajuda && (
        <p id={`${id}-ajuda`} className="ajuda">
          {ajuda}
        </p>
      )}
      <input
        {...input}
        id={id}
        aria-invalid={erro ? true : undefined}
        aria-describedby={descricoes || undefined}
      />
      {erro && (
        <p id={`${id}-erro`} className="erro">
          {erro}
        </p>
      )}
    </div>
  )
}

interface PropsDasOpcoes<T extends string> {
  rotulo: string
  opcoes: { valor: T; nome: string }[]
  valor: T | ''
  erro?: string
  aoMudar: (valor: T) => void
}

export function Opcoes<T extends string>(props: PropsDasOpcoes<T>) {
  const { rotulo, opcoes, valor, erro, aoMudar } = props
  const id = useId()
  return (
    <fieldset
      className="campo"
      data-erro={erro ? true : undefined}
      aria-describedby={erro ? `${id}-erro` : undefined}
    >
      <legend>{rotulo}</legend>
      <div className="opcoes">
        {opcoes.map((opcao) => (
          <label key={opcao.valor} className="opcao">
            <input
              type="radio"
              name={id}
              checked={valor === opcao.valor}
              onChange={() => aoMudar(opcao.valor)}
            />
            {opcao.nome}
          </label>
        ))}
      </div>
      {erro && (
        <p id={`${id}-erro`} className="erro">
          {erro}
        </p>
      )}
    </fieldset>
  )
}
