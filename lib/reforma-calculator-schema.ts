export type CalculatorMode = "executivo" | "fiscal";

export type FieldPriority = "required" | "recommended" | "optional";

export interface CalculatorField {
  id: string;
  label: string;
  priority: FieldPriority;
  rationale: string;
  notes?: string;
}

export interface CalculatorStepSchema {
  id: string;
  title: string;
  objective: string;
  fields: CalculatorField[];
}

export interface CalculatorSchema {
  mode: CalculatorMode;
  positioning: string;
  steps: CalculatorStepSchema[];
}

export const EXECUTIVE_CALCULATOR_SCHEMA: CalculatorSchema = {
  mode: "executivo",
  positioning:
    "Estimativa estratégica de impacto da reforma para decisão executiva. Não substitui apuração fiscal.",
  steps: [
    {
      id: "empresa",
      title: "Empresa e Enquadramento",
      objective: "Identificar o contribuinte, localização de destino e regime atual.",
      fields: [
        {
          id: "cnpj",
          label: "CNPJ",
          priority: "required",
          rationale: "Permite identificar empresa, UF, CNAE e perfil básico do contribuinte.",
        },
        {
          id: "estado",
          label: "UF",
          priority: "required",
          rationale: "Afeta o componente estadual do IBS e a análise por destino.",
        },
        {
          id: "cidade",
          label: "Município",
          priority: "required",
          rationale: "Afeta o componente municipal do IBS e o local da operação.",
        },
        {
          id: "regime_atual",
          label: "Regime atual da empresa",
          priority: "required",
          rationale: "Muda a comparação entre sistema atual e IBS/CBS.",
          notes: "Ex.: Simples, Lucro Presumido, Lucro Real.",
        },
        {
          id: "tipo_operacao",
          label: "Perfil da operação",
          priority: "recommended",
          rationale: "Diferencia cenários B2B, B2C, exportação e operação mista.",
          notes: "Ex.: B2B, B2C, exportação, marketplace.",
        },
      ],
    },
    {
      id: "saida",
      title: "Receita e Itens Vendidos",
      objective: "Medir a base econômica da saída e o mix tributário principal.",
      fields: [
        {
          id: "ncm_nbs_principal",
          label: "NCM ou NBS principal",
          priority: "required",
          rationale: "É o mínimo para aproximar tratamento tributário por item.",
        },
        {
          id: "descricao_item",
          label: "Descrição do item ou serviço",
          priority: "required",
          rationale: "Ajuda na validação humana da classificação fiscal.",
        },
        {
          id: "receita_anual_item",
          label: "Receita anual por item ou grupo fiscal",
          priority: "required",
          rationale: "Base para estimar impacto total por família de operação.",
        },
        {
          id: "percentual_exportacao",
          label: "Percentual de exportação",
          priority: "recommended",
          rationale: "Exportações têm tratamento distinto e afetam o cálculo.",
        },
        {
          id: "imposto_seletivo",
          label: "Sujeição a Imposto Seletivo",
          priority: "recommended",
          rationale: "Alguns setores podem ter incidência adicional relevante.",
        },
      ],
    },
    {
      id: "credito",
      title: "Insumos e Créditos",
      objective: "Estimar potencial de crédito sem exigir escrituração completa.",
      fields: [
        {
          id: "compras_tributadas",
          label: "Volume anual de compras tributadas",
          priority: "required",
          rationale: "Sem esse dado, a estimativa de não cumulatividade fica fraca.",
        },
        {
          id: "frete_tributado",
          label: "Frete contratado com crédito potencial",
          priority: "recommended",
          rationale: "Frete costuma ser relevante no varejo e afeta crédito.",
        },
        {
          id: "servicos_essenciais",
          label: "Serviços com crédito potencial",
          priority: "recommended",
          rationale: "Ex.: armazenagem, tecnologia operacional, logística.",
        },
        {
          id: "itens_sem_credito",
          label: "Aquisições sem crédito relevante",
          priority: "optional",
          rationale: "Ajuda a evitar superestimar o crédito.",
        },
      ],
    },
  ],
};

export const FISCAL_CALCULATOR_SCHEMA: CalculatorSchema = {
  mode: "fiscal",
  positioning:
    "Simulação fiscal estruturada por item/operação representativa, com aderência maior ao desenho da reforma.",
  steps: [
    {
      id: "empresa",
      title: "Empresa, Regime e Contexto da Operação",
      objective: "Capturar dados cadastrais e enquadramentos que mudam incidência, local e regime.",
      fields: [
        {
          id: "cnpj",
          label: "CNPJ",
          priority: "required",
          rationale: "Base cadastral do contribuinte e ponto de integração com dados externos.",
        },
        {
          id: "cnae",
          label: "CNAE principal",
          priority: "recommended",
          rationale: "Ajuda em regimes específicos, interpretação e validação.",
        },
        {
          id: "regime_atual",
          label: "Regime atual",
          priority: "required",
          rationale: "Muda a comparação e regras de creditamento.",
        },
        {
          id: "optante_regime_regular",
          label: "Opção pelo regime regular IBS/CBS",
          priority: "recommended",
          rationale: "Especialmente importante para optantes do Simples.",
        },
        {
          id: "uf_destino",
          label: "UF de destino da operação",
          priority: "required",
          rationale: "Elemento central do IBS no destino.",
        },
        {
          id: "municipio_destino",
          label: "Município de destino da operação",
          priority: "required",
          rationale: "Necessário para o componente municipal e regras locacionais.",
        },
        {
          id: "natureza_operacao",
          label: "Natureza da operação",
          priority: "required",
          rationale: "Distingue venda, devolução, bonificação, importação, exportação, remessa etc.",
        },
      ],
    },
    {
      id: "item",
      title: "Classificação Fiscal do Item",
      objective: "Capturar a tipificação fiscal mínima exigida pelo novo desenho documental e de cálculo.",
      fields: [
        {
          id: "tipo_item",
          label: "Bem, serviço ou bem imaterial/direito",
          priority: "required",
          rationale: "Muda regras de incidência, local e regimes específicos.",
        },
        {
          id: "ncm_nbs",
          label: "NCM ou NBS",
          priority: "required",
          rationale: "Chave para classificação tributária do item.",
        },
        {
          id: "descricao_item",
          label: "Descrição fiscal",
          priority: "required",
          rationale: "Validação do item que está sendo enquadrado.",
        },
        {
          id: "cst_ibs_cbs",
          label: "CST IBS/CBS",
          priority: "required",
          rationale: "Determina o tratamento tributário da operação.",
        },
        {
          id: "cclasstrib",
          label: "cClassTrib",
          priority: "required",
          rationale: "Tabela oficial de classificação tributária para IBS/CBS.",
        },
        {
          id: "ccredpres",
          label: "Código de crédito presumido",
          priority: "optional",
          rationale: "Necessário apenas quando houver hipótese legal aplicável.",
        },
      ],
    },
    {
      id: "base",
      title: "Base de Cálculo da Operação",
      objective: "Calcular IBS/CBS sobre os componentes corretos do valor da operação.",
      fields: [
        {
          id: "valor_operacao",
          label: "Valor da operação",
          priority: "required",
          rationale: "É a base principal do IBS/CBS, salvo regimes específicos.",
        },
        {
          id: "frete_cobrado",
          label: "Frete cobrado na operação",
          priority: "recommended",
          rationale: "Pode compor a base quando integra o valor da operação.",
        },
        {
          id: "seguro",
          label: "Seguro cobrado",
          priority: "optional",
          rationale: "Pode compor a base dependendo da operação.",
        },
        {
          id: "juros_multas_encargos",
          label: "Juros, multas e encargos",
          priority: "optional",
          rationale: "Precisam ser tratados quando cobrados na operação.",
        },
        {
          id: "descontos_condicionais",
          label: "Descontos condicionais",
          priority: "optional",
          rationale: "Podem alterar a composição da base.",
        },
        {
          id: "imposto_seletivo",
          label: "Imposto Seletivo incidente",
          priority: "optional",
          rationale: "Pode compor a base do CBS/IBS conforme o caso.",
        },
      ],
    },
    {
      id: "credito",
      title: "Créditos da Não Cumulatividade",
      objective: "Evitar crédito presumido arbitrário e aproximar o desenho legal da LC 214.",
      fields: [
        {
          id: "documento_fiscal_idoneo",
          label: "Documento fiscal eletrônico idôneo",
          priority: "required",
          rationale: "Condição básica para apropriação do crédito.",
        },
        {
          id: "pagamento_reconhecido",
          label: "Pagamento reconhecido do IBS/CBS na aquisição",
          priority: "required",
          rationale: "Apropriação do crédito depende do pagamento reconhecido.",
        },
        {
          id: "valor_creditavel_ibs",
          label: "Valor creditável de IBS",
          priority: "required",
          rationale: "Crédito deve ser segregado entre IBS e CBS.",
        },
        {
          id: "valor_creditavel_cbs",
          label: "Valor creditável de CBS",
          priority: "required",
          rationale: "Crédito deve ser segregado entre IBS e CBS.",
        },
        {
          id: "uso_consumo_pessoal",
          label: "Indicação de uso/consumo pessoal",
          priority: "required",
          rationale: "Veda ou limita apropriação do crédito em diversas hipóteses.",
        },
        {
          id: "fornecedor_simples",
          label: "Fornecedor optante do Simples",
          priority: "recommended",
          rationale: "Afeta a lógica de crédito no novo regime.",
        },
      ],
    },
  ],
};
