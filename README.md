# TaxLens

Simulador do impacto da Reforma Tributária (CBS, IBS e Imposto Seletivo) para empresas. A pessoa informa os dados da operação e o TaxLens estima os novos tributos, compara com o sistema atual e mostra o resultado em painéis.

Projeto feito em dupla com [Cristopher Aguiar](https://github.com/CristopherAguiar) em um hackathon, em março de 2026.

**Demonstração:** https://tax-lens-xi.vercel.app

## O que o projeto faz

- Simulação em várias etapas: empresa e enquadramento, receita e itens vendidos, insumos e créditos.
- Motor de cálculo em Python (`tax_engine/`) para CBS e IBS, com base de cálculo, créditos, Imposto Seletivo e comparativo com o sistema atual, seguindo a estrutura da calculadora oficial da reforma.
- API em Next.js (`app/api/tax-engine`) que valida a entrada e chama o motor Python.
- Painel com várias simulações, gráficos de impacto e linha do tempo da transição de 2026 a 2033.
- Calculadora rápida, onboarding com tutorial guiado, tela de planos e modo escuro.

## Minha parte

- Painel central de simulações, com navegação entre elas em tempo real.
- Layout da tela de resultado e ajuste do tutorial durante a simulação.
- Fluxo de planos e menu lateral responsivo no celular.

## Tecnologias

TypeScript, Next.js 14, React, Tailwind CSS, shadcn/ui, Recharts e Python.

## Como rodar

```bash
npm install
npm run dev
```

O motor de cálculo precisa de Python 3 instalado. Detalhes da integração em [GUIA_INTEGRACAO_PYTHON.md](GUIA_INTEGRACAO_PYTHON.md) e do escopo da calculadora em [CALCULADORA_REFORMA_TRIBUTARIA_ESCOPO.md](CALCULADORA_REFORMA_TRIBUTARIA_ESCOPO.md).

## Aviso

É um simulador para estimativa e estudo. Não substitui a apuração fiscal feita por um contador.
