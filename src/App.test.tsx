import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import { App } from './App'

const clicar = (nome: string) => userEvent.click(screen.getByRole('button', { name: nome }))
const escolher = (rotulo: string) => userEvent.click(screen.getByLabelText(rotulo))
const digitar = (rotulo: string | RegExp, texto: string) =>
  userEvent.type(screen.getByLabelText(rotulo), texto)

async function abrir(seguro: RegExp, pergunta: string) {
  await userEvent.click(screen.getByRole('link', { name: seguro }))
  await screen.findByRole('heading', { name: pergunta })
}

async function preencherCasa() {
  await escolher('Casa')
  await escolher('Próprio')
  await digitar('CEP', '06000000')
  await digitar(/Quanto vale/, '40000')
  await digitar(/construir de novo/, '250000')
}

async function preencherCarro() {
  await digitar(/Quanto vale/, '60000')
  await digitar(/Idade/, '30')
  await escolher('Garagem')
  await digitar(/CEP/, '06000000')
}

async function preencherSaude() {
  await digitar(/Idade/, '30')
  await escolher('Coletivo')
  await digitar('CEP', '06000000')
}

async function irAteResultado() {
  await clicar('Escolher a proteção')
  await screen.findByRole('heading', { name: 'O que você quer proteger?' })
  await clicar('Ver resultado')
  await screen.findByRole('heading', { name: 'E se acontecer?' })
}

const suaParte = () => screen.getByText('Você paga').nextSibling

it('cota a casa do começo ao fim', async () => {
  render(<App />)
  await abrir(/Casa/, 'Como é a sua casa?')
  await preencherCasa()
  await clicar('Escolher a proteção')
  await screen.findByRole('heading', { name: 'O que você quer proteger?' })
  await escolher('Vidros')
  await escolher('Vazamento')
  await clicar('Ver resultado')

  expect(await screen.findByRole('heading', { name: /69,94 por mês/ })).toHaveFocus()
})

it('no carro, o roubo tem valor fixo e não mostra a régua', async () => {
  render(<App />)
  await abrir(/Carro/, 'Como é o seu carro?')
  await preencherCarro()
  await irAteResultado()
  expect(screen.getByRole('slider')).toBeInTheDocument()

  await escolher('Levaram o carro')
  expect(screen.queryByRole('slider')).not.toBeInTheDocument()
  expect(suaParte()).toHaveTextContent(/R\$\s0$/)
})

it('na saúde, explica a carência', async () => {
  render(<App />)
  await abrir(/Saúde/, 'Para quem é o seguro?')
  await preencherSaude()
  await irAteResultado()

  const tempo = screen.getByRole('slider', { name: /Tempo desde que contratou/ })
  expect(tempo).toHaveAttribute('aria-valuetext', '365 dias')
  expect(suaParte()).toHaveTextContent('150')
})

it('soma os seguros na página inicial', async () => {
  location.hash = '#carro/dados'
  const { unmount } = render(<App />)
  await preencherCarro()
  unmount()

  location.hash = '#saude/dados'
  render(<App />)
  await preencherSaude()
  await userEvent.click(screen.getByRole('link', { name: 'Abrigo, página inicial' }))

  expect(await screen.findByText(/Seus 2 seguros juntos/)).toBeInTheDocument()
  expect(screen.getAllByText(/Sua cotação/)).toHaveLength(2)
})

it('mostra os erros e leva ao primeiro campo com problema', async () => {
  location.hash = '#casa/dados'
  render(<App />)
  expect(screen.queryByText('O CEP tem 8 números.')).not.toBeInTheDocument()
  await clicar('Escolher a proteção')

  expect(screen.getByLabelText('Casa')).toHaveFocus()
  expect(screen.getByLabelText('CEP')).toBeInvalid()
  expect(screen.getByLabelText('CEP')).toHaveAccessibleDescription('O CEP tem 8 números.')
})

it('não deixa pular a primeira etapa nem avança sozinho ao terminar de digitar', async () => {
  location.hash = '#casa/resultado'
  render(<App />)
  await preencherCasa()

  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Como é a sua casa?')
  expect(location.hash).toBe('#casa/dados')
})

it('acende o que foi escolhido e deixa incluir a proteção que faltou', async () => {
  location.hash = '#casa/dados'
  render(<App />)
  await preencherCasa()
  await irAteResultado()
  expect(screen.getByRole('img')).toHaveAccessibleName(
    'Desenho de casa. Aceso: Incêndio, Roubo, Danos elétricos.',
  )

  await escolher('Um cano estourou na parede')
  const simulador = within(screen.getByRole('region', { name: 'E se acontecer?' }))
  expect(suaParte()).toHaveTextContent('4.800')

  await userEvent.click(simulador.getByRole('button', { name: 'Incluir esta proteção' }))
  expect(suaParte()).toHaveTextContent('960')
  expect(screen.getByRole('heading', { name: 'E se acontecer?' })).toHaveFocus()
  expect(screen.getByRole('img')).toHaveAccessibleName(/Vazamento/)
})

it('refazer apaga só as respostas daquele seguro', async () => {
  location.hash = '#casa/dados'
  render(<App />)
  await preencherCasa()
  await irAteResultado()
  await clicar('Refazer')

  expect(await screen.findByRole('heading', { name: 'Como é a sua casa?' })).toBeInTheDocument()
  expect(screen.getByLabelText('CEP')).toHaveValue('')
})
