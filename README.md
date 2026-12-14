# Abrigo: cotação de seguro

Cotação de seguro de **casa, carro e saúde** que mostra, além do preço, **quanto você ainda paga se algo acontecer**.

[Abrir o site](https://luckfipis.github.io/cotacao-seguro/)

![Página inicial com uma casa, um carro e uma pessoa na mesma rua, à noite. As partes protegidas estão acesas.](docs/inicio.png)

## O problema

Quem contrata um seguro costuma olhar a mensalidade e só descobre as regras quando precisa usar. Cada seguro aqui explica a regra que mais confunde:

| Seguro | O que ele deixa claro |
|---|---|
| Casa | A franquia e o limite de cada proteção |
| Carro | A franquia fixa, e por que ela não existe em roubo e perda total |
| Saúde | A coparticipação e a carência, que é o tempo de espera |

No simulador "E se acontecer?", a pessoa escolhe uma situação, muda o valor e vê na hora a parte do seguro e a parte dela. No desenho, o que está protegido fica aceso.

![Resultado do seguro de saúde. Uma conta de R$ 2.400 é dividida entre o seguro e a pessoa.](docs/resultado.png)

## Como foi feito

Os três seguros usam as mesmas telas. Cada um é um arquivo que segue o tipo `Seguro`, com as perguntas, as proteções e as contas:

```
src/dominio/seguro.ts    o que todo seguro precisa ter
src/dominio/casa.ts      as regras de cada um
src/dominio/carro.ts
src/dominio/saude.ts
src/dominio/seguros.ts   a lista que o site mostra
```

Para criar outro, é preciso escrever um arquivo de regras e um desenho. As telas não mudam, e os testes gerais já conferem o seguro novo.

## Escolhas

- **Formulário sem biblioteca.** As perguntas são uma lista de dados, e uma função confere todas. Dá para testar sem abrir a tela.
- **O valor digitado não é adivinhado.** `40.00` pode ser quarenta reais ou um erro. Nesse caso, o campo pede para corrigir.
- **A etapa fica no endereço.** O botão voltar do navegador volta uma etapa, em vez de sair do site.
- **Erros só depois de tentar continuar.** O foco vai para o primeiro campo com problema, e o leitor de tela lê o motivo.
- **Sem dados pessoais.** O site não pede nome, CPF, placa nem doenças, porque o preço não usa nada disso.

## Limites

A Abrigo não existe. Preços, taxas, prazos e regras foram inventados e não servem de base para contratar um seguro. As respostas ficam só no navegador.

## Como rodar

```bash
npm install
npm run dev
npm test
```

Feito com React, TypeScript, Vite, Vitest e Testing Library. Desenvolvido com ajuda de IA (Claude Code).
