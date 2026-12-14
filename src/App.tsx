import { useEffect, useRef, useState } from 'react'
import { Inicio } from './componentes/Inicio'
import { Jornada } from './componentes/Jornada'
import { carregar, salvar } from './estado/armazenamento'
import { useRota } from './estado/rota'

export function App() {
  const [pedidos, setPedidos] = useState(carregar)
  const rota = useRota()
  const tela = rota ? `${rota.seguro.id}/${rota.etapa}` : 'inicio'
  const telaAnterior = useRef(tela)

  useEffect(() => salvar(pedidos), [pedidos])

  // Ao trocar de tela, volta ao topo e avisa o leitor de tela pelo título.
  useEffect(() => {
    if (telaAnterior.current === tela) return
    telaAnterior.current = tela
    document.documentElement.scrollTop = 0
    document.querySelector('h1')?.focus({ preventScroll: true })
  }, [tela])

  if (!rota) return <Inicio pedidos={pedidos} />

  const { seguro, etapa } = rota
  return (
    <Jornada
      key={seguro.id}
      seguro={seguro}
      etapaPedida={etapa}
      pedido={pedidos[seguro.id]!}
      aoMudar={(pedido) => setPedidos((atuais) => ({ ...atuais, [seguro.id]: pedido }))}
    />
  )
}
