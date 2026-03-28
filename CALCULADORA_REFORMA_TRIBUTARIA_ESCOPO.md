# Calculadora da Reforma Tributária

## Posicionamento

O produto deve escolher explicitamente um destes modos:

1. `Simulador Executivo`
Objetivo: estimativa estratégica de impacto para tomada de decisão.
Não substitui apuração fiscal.

2. `Simulador Fiscal Estruturado`
Objetivo: simulação mais aderente à lógica documental e de cálculo da reforma.
Exige classificação fiscal por item e dados de crédito.

Hoje o formulário está entre os dois modelos: pede campos gerenciais demais para um simulador executivo e campos fiscais de menos para um simulador aderente.

## Proposta de formulário mínimo

### Modo executivo

#### Etapa 1. Empresa e enquadramento
- `CNPJ`
- `UF`
- `Município`
- `Regime atual`
- `Perfil da operação`

#### Etapa 2. Receita e itens vendidos
- `NCM ou NBS principal`
- `Descrição do item/serviço`
- `Receita anual por item ou grupo fiscal`
- `Percentual de exportação`
- `Sujeição a Imposto Seletivo`

#### Etapa 3. Insumos e créditos
- `Volume anual de compras tributadas`
- `Frete com potencial de crédito`
- `Serviços com potencial de crédito`
- `Aquisições sem crédito relevante`

### Modo fiscal estruturado

#### Etapa 1. Empresa, regime e contexto
- `CNPJ`
- `CNAE principal`
- `Regime atual`
- `Opção pelo regime regular IBS/CBS`
- `UF de destino`
- `Município de destino`
- `Natureza da operação`

#### Etapa 2. Classificação fiscal do item
- `Tipo do item`
- `NCM/NBS`
- `Descrição fiscal`
- `CST IBS/CBS`
- `cClassTrib`
- `cCredPres`, quando aplicável

#### Etapa 3. Base de cálculo
- `Valor da operação`
- `Frete cobrado`
- `Seguro`
- `Juros, multas e encargos`
- `Descontos condicionais`
- `Imposto Seletivo`, quando aplicável

#### Etapa 4. Créditos
- `Documento fiscal eletrônico idôneo`
- `Pagamento reconhecido`
- `Valor creditável de IBS`
- `Valor creditável de CBS`
- `Uso/consumo pessoal`
- `Fornecedor no Simples`, quando aplicável

## Campos que não devem ficar no núcleo do cálculo

Os campos abaixo podem continuar na plataforma, mas não devem ser apresentados como base do cálculo fiscal principal:

- `Nome fantasia`
- `Razão social`
- `Marketing`
- `Plataformas`
- `Energia e operação`
- `Outros custos` genéricos

Esses dados são úteis para dashboard, inteligência comercial e análises gerenciais, mas não para apuração minimamente aderente do IBS/CBS.

## Gaps do formulário atual

- Falta `NCM/NBS` por item.
- Falta `CST IBS/CBS`.
- Falta `cClassTrib`.
- Falta composição da base da operação.
- Falta estrutura real de crédito.
- Falta natureza da operação.
- Falta distinguir bem, serviço e bem imaterial.
- Falta regras de exportação, importação e regimes específicos.

## Direção recomendada

Se a meta imediata for hackathon:

1. Reposicionar a tela atual como `Simulador Executivo`.
2. Reduzir o número de campos gerenciais.
3. Incluir `NCM/NBS principal`, `perfil da operação` e `compras tributadas`.
4. Exibir aviso claro de que se trata de estimativa.

Se a meta seguinte for aderência fiscal:

1. Criar um segundo fluxo chamado `Simulador Fiscal`.
2. Estruturar o cálculo por item/operação.
3. Integrar tabelas oficiais de `CST`, `cClassTrib` e `cCredPres`.
4. Revisar o motor para remover crédito presumido arbitrário.

## Implementação no código

O esquema sugerido foi materializado em:

- [lib/reforma-calculator-schema.ts](c:/Users/bushi/Desktop/TaxLens/lib/reforma-calculator-schema.ts)

Esse arquivo pode ser usado como base para refatorar a UI e separar os modos `executivo` e `fiscal`.
