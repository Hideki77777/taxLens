"use client";

import React, { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSidebarStore } from "@/lib/sidebar-store";
import { useSimulationStore } from "@/lib/simulation-store";
import { useTutorialStore } from "@/lib/tutorial-store";
import { useUserPreferences } from "@/lib/user-preferences";
import { buildSimulationSeeds, readCompanyProfile } from "@/lib/company-profile";
import type { CreditProfile, ItemOrigin, OperationType, SimulationResult, SimulationInputsSnapshot } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  Building2,
  MapPin,
  Package,
  ShoppingBag,
  DollarSign,
  Calculator,
  ChevronRight,
  ChevronLeft,
  Plus,
  Trash2,
  HelpCircle,
  TrendingDown,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Download,
  FileText,
  Loader2,
  Search,
  Star,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

// ─────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────
interface Produto {
  id: string;
  nome: string;
  cestaBásica: boolean;
  categoria: string;
  taxaReducao: number;
  tipoProduto: string;
}

interface FaturamentoItem {
  categoria: string;
  nacional: number;
  exportacao: number;
}

interface Custos {
  cmv: number;
  frete: number;
  marketing: number;
  plataformas: number;
  taxasPagamento: number;
  embalagens: number;
  energiaOperacao: number;
  outros: number;
}

interface FormState {
  cnpj: string;
  razaoSocial: string;
  nomeFantasia: string;
  cnae: string;
  endereco: string;
  estado: string;
  cidade: string;
  operationType: OperationType | "";
  itemOrigin: ItemOrigin | "";
  creditProfile: CreditProfile | "";
  produtos: Produto[];
  faturamento: FaturamentoItem[];
  custos: Custos;
}

// ─────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────
const ESTADOS = [
  "AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG",
  "PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO",
];

const CATEGORIAS = [
  "Eletrônicos","Moda","Cosméticos","Alimentos","Casa e Decoração","Suplementos","Pet Shop","Outros",
];

const TIPOS_PRODUTO = ["Revenda", "Produção própria", "Importado"];

// Labels adaptados por nível de conhecimento
const LABEL_BY_LEVEL = {
  iniciante: {
    cnpjPlaceholder: "Ex: 12.345.678/0001-90",
    cnpjHelper: "O CNPJ é um número que identifica sua empresa. Clique na lupa para preencher automaticamente.",
    estadoLabel: "Em qual Estado fica sua empresa?",
    estadoHelper: "O Estado define as alíquotas de IBS (Imposto sobre Bens e Serviços) que você pagará.",
    cidadeLabel: "E em qual Cidade?",
    faturamentoLabel: "Quanto sua empresa faturou no último ano? (em R$)",
    faturamentoHelper: "Faturamento é o total de vendas da sua empresa em um período.",
  },
  intermediario: {
    cnpjPlaceholder: "00.000.000/0000-00",
    cnpjHelper: "Preencha ou use a busca automática",
    estadoLabel: "Estado",
    estadoHelper: "Define alíquota IBS estadual",
    cidadeLabel: "Município",
    faturamentoLabel: "Faturamento (R$)",
    faturamentoHelper: "Total de vendas no período",
  },
  avancado: {
    cnpjPlaceholder: "00.000.000/0000-00",
    cnpjHelper: "Buscar dados via API",
    estadoLabel: "UF",
    estadoHelper: "",
    cidadeLabel: "Município",
    faturamentoLabel: "Faturamento (R$)",
    faturamentoHelper: "",
  },
};

const TAXA_REDUCAO_CATEGORIA: Record<string, number> = {
  Alimentos: 60,
  Suplementos: 20,
  "Pet Shop": 20,
  Eletrônicos: 0,
  Moda: 0,
  Cosméticos: 0,
  "Casa e Decoração": 0,
  Outros: 0,
};

const CUSTOS_LABELS: Record<keyof Custos, string> = {
  cmv: "Compra de Mercadorias (CMV)",
  frete: "Frete e Logística",
  marketing: "Marketing (Meta Ads, Google Ads)",
  plataformas: "Plataformas (Shopify, etc.)",
  taxasPagamento: "Taxas de Pagamento",
  embalagens: "Embalagens",
  energiaOperacao: "Energia e Operação",
  outros: "Outros Custos",
};

const STEPS = [
  { label: "Dados da Empresa", icon: Building2 },
  { label: "Estrutura do Neg?cio", icon: Building2 },
  { label: "Produtos", icon: Package },
  { label: "Faturamento", icon: DollarSign },
  { label: "Custos e Despesas", icon: Calculator },
];


const DISCLAIMER_ITEMS = [
  {
    title: "Escopo limitado",
    text: "Este simulador apresenta resultados aproximados com base nos dados informados.",
  },
  {
    title: "Limitação de responsabilidade",
    text: "Os resultados não substituem análise contábil ou jurídica especializada.",
  },
  {
    title: "Cenário de transição",
    text: "Os valores consideram parâmetros simplificados entre 2026 e 2033.",
  },
  {
    title: "Alíquotas",
    text: "A alíquota padrão considerada é de aproximadamente 28%, podendo sofrer alterações.",
  },
  {
    title: "Obrigatoriedade",
    text: "Empresas com faturamento acima de R$ 3.600.000,00 passam a ser contribuintes de IBS e CBS.",
  },
];

// Transição conforme cronograma LC 214/2025
// IBS: 1/9 ao ano de 2029 a 2032, pleno em 2033; CBS: plena a partir de 2028
// 2026-2027: período de teste (0.9% CBS, 0.1% IBS)
const TRANSICAO_BASE = [
  { ano: 2026, ibsFrac: 0.004, cbsFrac: 0.034 },  // teste: IBS 0.1%, CBS 0.9%
  { ano: 2027, ibsFrac: 0.004, cbsFrac: 0.034 },  // teste
  { ano: 2028, ibsFrac: 0.076, cbsFrac: 1.0 },    // CBS plena, IBS 1/9 da alíquota
  { ano: 2029, ibsFrac: 0.153, cbsFrac: 1.0 },    // IBS 2/9
  { ano: 2030, ibsFrac: 0.229, cbsFrac: 1.0 },    // IBS 3/9
  { ano: 2031, ibsFrac: 0.306, cbsFrac: 1.0 },    // IBS 4/9
  { ano: 2032, ibsFrac: 0.382, cbsFrac: 1.0 },    // IBS 5/9
  { ano: 2033, ibsFrac: 1.0,   cbsFrac: 1.0 },    // IBS pleno
];

// ─────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────
function fmt(n: number) {
  return n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function pct(n: number) {
  return n.toFixed(2).replace(".", ",") + "%";
}

function maskCNPJ(v: string) {
  return v
    .replace(/\D/g, "").slice(0, 14)
    .replace(/^(\d{2})(\d)/, "$1.$2")
    .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1/$2")
    .replace(/(\d{4})(\d)/, "$1-$2");
}

function calcularSimulacao(state: FormState): SimulationResult {
  const fatTotal = state.faturamento.reduce((s, f) => s + f.nacional + f.exportacao, 0);

  const avgReducao =
    state.produtos.length > 0
      ? state.produtos.reduce((s, p) => s + (p.cestaBásica ? 100 : p.taxaReducao), 0) /
        state.produtos.length
      : 0;

  const creditFactorMap: Record<CreditProfile, number> = {
    alto: 0.62,
    medio: 0.5,
    baixo: 0.35,
  };

  const operationFactorMap: Record<OperationType, number> = {
    b2b: 0.94,
    b2c: 1,
    exportacao: 0.15,
    marketplace: 0.97,
  };

  const currentRateBaseMap: Record<ItemOrigin, number> = {
    revenda: 0.091,
    fabricacao_propria: 0.097,
    importado: 0.118,
  };

  const creditFactor = state.creditProfile ? creditFactorMap[state.creditProfile] : 0.5;
  const operationFactor = state.operationType ? operationFactorMap[state.operationType] : 1;
  const currentRateBase = state.itemOrigin ? currentRateBaseMap[state.itemOrigin] : 0.091;

  // Alíquota padrão reform: 28% bruto, ajustada por reduções e perfil fiscal da operação.
  const aliquotaReforma = 0.28 * (1 - avgReducao / 100) * (1 - creditFactor) * operationFactor;
  const aliquotaAtual = currentRateBase;

  const reformaTotal = fatTotal * aliquotaReforma;
  const atualTotal = fatTotal * aliquotaAtual;
  const economia = atualTotal - reformaTotal;

  // IBS ref: 17.5%, CBS ref: 8.8%
  const ibsRef = 0.175 * (1 - avgReducao / 100) * 0.5;
  const cbsRef = 0.088 * (1 - avgReducao / 100) * 0.5;

  const transicao = TRANSICAO_BASE.map(({ ano, ibsFrac, cbsFrac }) => {
    const ibs = Math.round(ibsRef * ibsFrac * fatTotal);
    const cbs = Math.round(cbsRef * cbsFrac * fatTotal);
    return { ano, total: ibs + cbs, ibs, cbs };
  });

  const economiaTotal2033 = transicao.reduce((sum, point) => {
    const atualAnoTotal = fatTotal * aliquotaAtual;
    return sum + (atualAnoTotal - point.total);
  }, 0);

  const inflacaoArray = [3.91, 7.88, 11.63, 15.54, 19.58, 23.87, 28.16, 32.61];
  const crescimentoArray = [0, 140.25, 272.39, 477.2, 794.66, 1286.72, 2049.42, 3231.61];

  const receitaAtualizada = TRANSICAO_BASE.map(({ ano }, index) => {
    const inflacao = inflacaoArray[index];
    const crescimento = crescimentoArray[index];
    return {
      ano,
      receita: fatTotal,
      inflacao,
      crescimento,
      receitaAtualizada: fatTotal * (1 + inflacao / 100) * (1 + crescimento / 100),
    };
  });

  return {
    reformaCarga: aliquotaReforma * 100,
    atualCarga: aliquotaAtual * 100,
    economia,
    faturamentoTotal: fatTotal,
    reformaTotal,
    atualTotal,
    transicao,
    economiaTotal2033,
    receitaAtualizada,
  };
}

// ─────────────────────────────────────────────
// Step 1 — Personalidade Jurídica
// ─────────────────────────────────────────────
function StepPersonalidade({
  state,
  update,
  labels,
}: {
  state: FormState;
  update: (p: Partial<FormState>) => void;
  labels?: typeof LABEL_BY_LEVEL.iniciante;
}) {
  const [loading, setLoading] = useState(false);
  const [cnpjError, setCnpjError] = useState("");
  const displayLabels = labels || LABEL_BY_LEVEL.avancado;

  async function fetchCNPJ(cnpj: string) {
    const raw = cnpj.replace(/\D/g, "");
    if (raw.length !== 14) return;
    setLoading(true);
    setCnpjError("");
    try {
      const res = await fetch(`https://api.opencnpj.org/v1/${raw}`);
      if (!res.ok) throw new Error("CNPJ n?o encontrado");
      const data = await res.json();
      update({
        razaoSocial: data.razao_social || "",
        nomeFantasia: data.nome_fantasia || "",
        cnae: data.cnae_fiscal_descricao || data.cnae_fiscal || "",
        endereco: [data.logradouro, data.numero, data.complemento, data.bairro, data.municipio, data.uf]
          .filter(Boolean)
          .join(", "),
      });
    } catch {
      setCnpjError("N?o foi poss?vel localizar o CNPJ. Preencha manualmente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        Informe os dados da empresa e da localização fiscal para iniciar a simulação.
      </p>
      <div className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="cnpj">CNPJ *</Label>
          <div className="flex gap-2">
            <Input
              id="cnpj"
              placeholder="12.345.678/0001-90"
              value={state.cnpj}
              onChange={(e) => update({ cnpj: maskCNPJ(e.target.value) })}
              className="flex-1"
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => fetchCNPJ(state.cnpj)}
              disabled={loading}
              aria-label="Buscar dados do CNPJ"
              className="cursor-pointer shrink-0"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            </Button>
          </div>
          {cnpjError && (
            <p className="text-xs text-destructive flex items-center gap-1 mt-1">
              <AlertCircle className="w-3 h-3 shrink-0" /> {cnpjError}
            </p>
          )}
          <p className="text-xs text-muted-foreground">
            Clique na lupa para preencher automaticamente via API p?blica
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="razaoSocial">Raz?o Social</Label>
            <Input
              id="razaoSocial"
              placeholder="Empresa Ltda."
              value={state.razaoSocial}
              onChange={(e) => update({ razaoSocial: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="nomeFantasia">Nome Fantasia</Label>
            <Input
              id="nomeFantasia"
              placeholder="Nome fantasia"
              value={state.nomeFantasia}
              onChange={(e) => update({ nomeFantasia: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cnae">CNAE</Label>
            <Input
              id="cnae"
              placeholder="Atividade econ?mica"
              value={state.cnae}
              onChange={(e) => update({ cnae: e.target.value })}
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="endereco">Endere?o</Label>
            <Input
              id="endereco"
              placeholder="Endere?o completo"
              value={state.endereco}
              onChange={(e) => update({ endereco: e.target.value })}
            />
          </div>
        </div>
        <div className="space-y-5">
          <p className="text-sm text-muted-foreground">{displayLabels.estadoHelper}</p>
          <div className="space-y-1.5">
            <Label htmlFor="estado">{displayLabels.estadoLabel} *</Label>
            <Select value={state.estado} onValueChange={(v) => update({ estado: v ?? "", cidade: "" })}>
              <SelectTrigger id="estado" className="cursor-pointer">
                <SelectValue placeholder={`Selecione o ${displayLabels.estadoLabel.toLowerCase()}`} />
              </SelectTrigger>
              <SelectContent>
                {ESTADOS.map((e) => (
                  <SelectItem key={e} value={e} className="cursor-pointer">{e}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cidade">{displayLabels.cidadeLabel} *</Label>
            <Input
              id="cidade"
              placeholder="Nome da cidade"
              value={state.cidade}
              onChange={(e) => update({ cidade: e.target.value })}
            />
          </div>
          {state.estado && state.cidade && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900">
              <CheckCircle2 className="w-4 h-4 text-green-600 dark:text-green-400 shrink-0" />
              <p className="text-sm text-green-700 dark:text-green-300">
                {state.cidade} - {state.estado}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


// Step 2 — Endereço
// ─────────────────────────────────────────────
function StepEndereco({
  state,
  update,
  labels,
}: {
  state: FormState;
  update: (p: Partial<FormState>) => void;
  labels?: typeof LABEL_BY_LEVEL.iniciante;
}) {
  const displayLabels = labels || LABEL_BY_LEVEL.avancado;

  return (
    <div className="space-y-5">
      <p className="text-sm text-muted-foreground">
        {displayLabels.estadoHelper}
      </p>
      <div className="space-y-1.5">
        <Label htmlFor="estado">{displayLabels.estadoLabel} *</Label>
        <Select value={state.estado} onValueChange={(v) => update({ estado: v ?? "", cidade: "" })}>
          <SelectTrigger id="estado" className="cursor-pointer">
            <SelectValue placeholder={`Selecione o ${displayLabels.estadoLabel.toLowerCase()}`} />
          </SelectTrigger>
          <SelectContent>
            {ESTADOS.map((e) => (
              <SelectItem key={e} value={e} className="cursor-pointer">{e}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="cidade">{displayLabels.cidadeLabel} *</Label>
        <Input
          id="cidade"
          placeholder="Nome da cidade"
          value={state.cidade}
          onChange={(e) => update({ cidade: e.target.value })}
        />
      </div>
      {state.estado && state.cidade && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900">
          <CheckCircle2 className="w-4 h-4 text-green-600 dark:text-green-400 shrink-0" />
          <p className="text-sm text-green-700 dark:text-green-300">
            {state.cidade} — {state.estado}
          </p>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// Step 3 — Estrutura do Negócio
// ─────────────────────────────────────────────
function StepEstrutura({
  state,
  update,
}: {
  state: FormState;
  update: (p: Partial<FormState>) => void;
}) {
  return (
    <div className="space-y-6">
      <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900">
        <div className="flex items-start gap-3">
          <Package className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-medium text-blue-800 dark:text-blue-200">Estrutura fiscal da operação</p>
            <p className="text-xs text-blue-600 dark:text-blue-400 mt-0.5 leading-relaxed">
              Esta etapa substitui a pergunta genérica sobre produto integrado por três sinais mais objetivos
              para a simulação fiscal: tipo da operação, origem do item e potencial de crédito nas aquisições.
            </p>
          </div>
        </div>
      </div>
      <div className="space-y-3">
        <p className="text-sm font-medium mb-1">Tipo da operação</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            { value: "b2b", label: "B2B", description: "Venda para outra empresa" },
            { value: "b2c", label: "B2C", description: "Venda direta ao consumidor" },
            { value: "exportacao", label: "Exportação", description: "Saída para mercado externo" },
            { value: "marketplace", label: "Marketplace", description: "Intermediação por plataforma" },
          ].map((option) => (
            <button
              key={option.value}
              onClick={() => update({ operationType: option.value as OperationType })}
              className={`flex flex-col items-start gap-1 p-4 rounded-xl border-2 transition-all duration-200 cursor-pointer ${
                state.operationType === option.value
                  ? "border-blue-500 bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300"
                  : "border-border hover:border-blue-300 dark:hover:border-blue-700 hover:bg-muted/50"
              }`}
            >
              <p className="font-semibold text-sm">{option.label}</p>
              <p className="text-xs text-muted-foreground text-left">{option.description}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <p className="text-sm font-medium mb-1">Origem predominante do item</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { value: "revenda", label: "Revenda" },
            { value: "fabricacao_propria", label: "Fabricação própria" },
            { value: "importado", label: "Importado" },
          ].map((option) => (
            <button
              key={option.value}
              onClick={() => update({ itemOrigin: option.value as ItemOrigin })}
              className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all duration-200 cursor-pointer ${
                state.itemOrigin === option.value
                  ? "border-blue-500 bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300"
                  : "border-border hover:border-blue-300 dark:hover:border-blue-700 hover:bg-muted/50"
              }`}
            >
              {option.value === "fabricacao_propria" ? (
                <Building2 className={`w-8 h-8 ${state.itemOrigin === option.value ? "text-blue-500" : "text-muted-foreground"}`} />
              ) : (
                <ShoppingBag className={`w-8 h-8 ${state.itemOrigin === option.value ? "text-blue-500" : "text-muted-foreground"}`} />
              )}
              <p className="font-semibold text-sm text-center">{option.label}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <p className="text-sm font-medium mb-1">Aquisições com potencial de crédito</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { value: "alto", label: "Alto", description: "Muitas compras e serviços creditáveis" },
            { value: "medio", label: "Médio", description: "Parte relevante das aquisições gera crédito" },
            { value: "baixo", label: "Baixo", description: "Poucas aquisições geram crédito" },
          ].map((option) => (
            <button
              key={option.value}
              onClick={() => update({ creditProfile: option.value as CreditProfile })}
              className={`flex flex-col items-start gap-1 p-4 rounded-xl border-2 transition-all duration-200 cursor-pointer ${
                state.creditProfile === option.value
                  ? "border-blue-500 bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300"
                  : "border-border hover:border-blue-300 dark:hover:border-blue-700 hover:bg-muted/50"
              }`}
            >
              <p className="font-semibold text-sm">{option.label}</p>
              <p className="text-xs text-muted-foreground text-left">{option.description}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Step 4 — Produtos
// ─────────────────────────────────────────────
function StepProdutos({
  state,
  update,
}: {
  state: FormState;
  update: (p: Partial<FormState>) => void;
}) {
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("Todos");
  const [form, setForm] = useState({
    nome: "",
    categoria: "Eletrônicos",
    tipoProduto: "Revenda",
    cestaBásica: false,
  });

  function addProduto() {
    if (!form.nome.trim()) return;
    const taxaReducao = form.cestaBásica ? 100 : (TAXA_REDUCAO_CATEGORIA[form.categoria] ?? 0);
    const novo: Produto = {
      id: Date.now().toString(),
      nome: form.nome.trim(),
      cestaBásica: form.cestaBásica,
      categoria: form.categoria,
      taxaReducao,
      tipoProduto: form.tipoProduto,
    };
    update({ produtos: [...state.produtos, novo] });
    setForm({ nome: "", categoria: "Eletrônicos", tipoProduto: "Revenda", cestaBásica: false });
  }

  function removeProduto(id: string) {
    update({ produtos: state.produtos.filter((p) => p.id !== id) });
  }

  const filtered = state.produtos.filter((p) => {
    const matchSearch = p.nome.toLowerCase().includes(search.toLowerCase());
    const matchCat = catFilter === "Todos" || p.categoria === catFilter;
    return matchSearch && matchCat;
  });

  return (
    <div className="space-y-5">
      {/* Add form */}
      <Card className="border-dashed border-2">
        <CardContent className="pt-4 space-y-4">
          <p className="text-sm font-medium text-muted-foreground">Adicionar produto</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="prodNome">Nome do produto *</Label>
              <Input
                id="prodNome"
                placeholder="Ex: Smartphone Android"
                value={form.nome}
                onChange={(e) => setForm({ ...form, nome: e.target.value })}
                onKeyDown={(e) => e.key === "Enter" && addProduto()}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Categoria</Label>
              <Select value={form.categoria} onValueChange={(v) => setForm({ ...form, categoria: v ?? form.categoria })}>
                <SelectTrigger className="cursor-pointer"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CATEGORIAS.map((c) => (
                    <SelectItem key={c} value={c} className="cursor-pointer">{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Tipo de Produto</Label>
              <Select value={form.tipoProduto} onValueChange={(v) => setForm({ ...form, tipoProduto: v ?? form.tipoProduto })}>
                <SelectTrigger className="cursor-pointer"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {TIPOS_PRODUTO.map((t) => (
                    <SelectItem key={t} value={t} className="cursor-pointer">{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-2">
              <Switch
                id="cestaBásica"
                checked={form.cestaBásica}
                onCheckedChange={(v) => setForm({ ...form, cestaBásica: v })}
              />
              <Label htmlFor="cestaBásica" className="cursor-pointer text-sm">Cesta Básica</Label>
              <Tooltip>
                <TooltipTrigger className="inline-flex items-center justify-center text-muted-foreground cursor-help rounded hover:text-foreground transition-colors">
                  <HelpCircle className="w-3.5 h-3.5" />
                </TooltipTrigger>
                <TooltipContent side="top" className="max-w-xs">
                  Produtos da cesta básica têm alíquota zero (100% de redução) na reforma tributária.
                </TooltipContent>
              </Tooltip>
            </div>
            <Button onClick={addProduto} size="sm" className="gap-1.5 cursor-pointer">
              <Plus className="w-4 h-4" /> Adicionar
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Quick category filters */}
      <div className="flex gap-1.5 flex-wrap">
        {["Todos", ...CATEGORIAS].map((c) => (
          <button
            key={c}
            onClick={() => setCatFilter(c)}
            className={`px-3 py-1 text-xs rounded-full border transition-all duration-150 cursor-pointer ${
              catFilter === c
                ? "bg-blue-500 text-white border-blue-500"
                : "border-border text-muted-foreground hover:border-blue-300 dark:hover:border-blue-700"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Search */}
      {state.produtos.length > 0 && (
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <Input
            placeholder="Buscar produto..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8"
          />
        </div>
      )}

      {/* Products table */}
      {filtered.length > 0 ? (
        <div className="rounded-xl border border-border overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="bg-muted/50 border-b border-border">
                <th className="text-left p-3 font-medium text-muted-foreground">Produto</th>
                <th className="text-center p-3 font-medium text-muted-foreground hidden sm:table-cell">Cesta</th>
                <th className="text-left p-3 font-medium text-muted-foreground hidden md:table-cell">Categoria</th>
                <th className="text-center p-3 font-medium text-muted-foreground">Redução</th>
                <th className="text-left p-3 font-medium text-muted-foreground hidden lg:table-cell">Tipo</th>
                <th className="p-3 w-10"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p, i) => (
                <tr
                  key={p.id}
                  className={`border-b last:border-0 border-border transition-colors hover:bg-muted/30 ${
                    i % 2 === 0 ? "" : "bg-muted/10"
                  }`}
                >
                  <td className="p-3 font-medium">{p.nome}</td>
                  <td className="p-3 text-center hidden sm:table-cell">
                    {p.cestaBásica
                      ? <Star className="w-4 h-4 text-amber-500 mx-auto" aria-label="Cesta básica" />
                      : <span className="text-muted-foreground">—</span>
                    }
                  </td>
                  <td className="p-3 hidden md:table-cell">
                    <Badge variant="secondary" className="text-xs">{p.categoria}</Badge>
                  </td>
                  <td className="p-3 text-center">
                    <span className={`font-mono text-xs font-semibold ${
                      p.taxaReducao > 0
                        ? "text-green-600 dark:text-green-400"
                        : "text-muted-foreground"
                    }`}>
                      {p.taxaReducao}%
                    </span>
                  </td>
                  <td className="p-3 hidden lg:table-cell text-muted-foreground text-xs">{p.tipoProduto}</td>
                  <td className="p-3">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeProduto(p.id)}
                      className="h-7 w-7 text-muted-foreground hover:text-destructive cursor-pointer"
                      aria-label={`Remover ${p.nome}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : state.produtos.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-12 text-center text-muted-foreground">
          <Package className="w-10 h-10 opacity-20" />
          <p className="text-sm">Nenhum produto adicionado ainda.</p>
          <p className="text-xs">Adicione pelo menos um produto para continuar.</p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-2 py-8 text-center text-muted-foreground">
          <Search className="w-8 h-8 opacity-20" />
          <p className="text-sm">Nenhum produto encontrado para "{search}"</p>
        </div>
      )}

      {state.produtos.length > 0 && (
        <p className="text-xs text-muted-foreground text-right">
          {state.produtos.length} produto(s) cadastrado(s)
        </p>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// Step 5 — Faturamento
// ─────────────────────────────────────────────
function StepFaturamento({
  state,
  update,
  labels,
}: {
  state: FormState;
  update: (p: Partial<FormState>) => void;
  labels?: typeof LABEL_BY_LEVEL.iniciante;
}) {
  const displayLabels = labels || LABEL_BY_LEVEL.avancado;
  const cats = [...new Set(state.produtos.map((p) => p.categoria))];

  function parseMoney(raw: string): number {
    const digits = raw.replace(/\D/g, "");
    return digits ? parseInt(digits) / 100 : 0;
  }

  function updateFat(cat: string, field: "nacional" | "exportacao", raw: string) {
    const val = parseMoney(raw);
    const existing = state.faturamento.find((f) => f.categoria === cat);
    if (existing) {
      update({
        faturamento: state.faturamento.map((f) =>
          f.categoria === cat ? { ...f, [field]: val } : f
        ),
      });
    } else {
      update({
        faturamento: [
          ...state.faturamento,
          { categoria: cat, nacional: field === "nacional" ? val : 0, exportacao: field === "exportacao" ? val : 0 },
        ],
      });
    }
  }

  function getFat(cat: string, field: "nacional" | "exportacao") {
    return state.faturamento.find((x) => x.categoria === cat)?.[field] ?? 0;
  }

  const totNacional = state.faturamento.reduce((s, f) => s + f.nacional, 0);
  const totExportacao = state.faturamento.reduce((s, f) => s + f.exportacao, 0);
  const totGeral = totNacional + totExportacao;

  return (
    <div className="space-y-5">
      <p className="text-sm text-muted-foreground">
        {displayLabels.faturamentoHelper}
      </p>

      {cats.length === 0 ? (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
          <p className="text-sm text-amber-700 dark:text-amber-300">
            Volte à etapa anterior e adicione produtos para preencher o faturamento.
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-border overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="bg-muted/50 border-b border-border">
                <th className="text-left p-3 font-medium text-muted-foreground">Produto</th>
                <th className="text-right p-3 font-medium text-muted-foreground">Mercado Nacional (R$)</th>
                <th className="text-right p-3 font-medium text-muted-foreground hidden sm:table-cell">Exportação (R$)</th>
                <th className="text-right p-3 font-medium text-muted-foreground">Total</th>
              </tr>
            </thead>
            <tbody>
              {cats.map((cat, i) => {
                const nat = getFat(cat, "nacional");
                const exp = getFat(cat, "exportacao");
                return (
                  <tr key={cat} className={`border-b last:border-0 border-border ${i % 2 === 0 ? "" : "bg-muted/10"}`}>
                    <td className="p-3">
                      <Badge variant="secondary" className="text-xs">{cat}</Badge>
                    </td>
                    <td className="p-2">
                      <Input
                        className="text-right font-mono text-sm h-8"
                        value={nat > 0 ? fmt(nat) : ""}
                        placeholder="R$ 0,00"
                        onChange={(e) => updateFat(cat, "nacional", e.target.value)}
                      />
                    </td>
                    <td className="p-2 hidden sm:table-cell">
                      <Input
                        className="text-right font-mono text-sm h-8"
                        value={exp > 0 ? fmt(exp) : ""}
                        placeholder="R$ 0,00"
                        onChange={(e) => updateFat(cat, "exportacao", e.target.value)}
                      />
                    </td>
                    <td className="p-3 text-right font-mono font-semibold">{fmt(nat + exp)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {totGeral > 0 && (
        <Card className="bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900">
          <CardContent className="pt-4 space-y-2">
            <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-wider mb-3">
              Resumo do Faturamento
            </p>
            {cats.map((c) => {
              const t = getFat(c, "nacional") + getFat(c, "exportacao");
              if (t === 0) return null;
              return (
                <div key={c} className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{c}</span>
                  <span className="font-mono font-medium">{fmt(t)}</span>
                </div>
              );
            })}
            <Separator className="my-2 bg-blue-200 dark:bg-blue-800" />
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Mercado Nacional</span>
              <span className="font-mono">{fmt(totNacional)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Exportação</span>
              <span className="font-mono">{fmt(totExportacao)}</span>
            </div>
            <Separator className="my-2 bg-blue-200 dark:bg-blue-800" />
            <div className="flex justify-between font-bold">
              <span>Total Geral</span>
              <span className="font-mono text-blue-700 dark:text-blue-300">{fmt(totGeral)}</span>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// Step 6 — Custos e Despesas
// ─────────────────────────────────────────────
function StepCustos({
  state,
  update,
}: {
  state: FormState;
  update: (p: Partial<FormState>) => void;
}) {
  function parseMoney(raw: string): number {
    const digits = raw.replace(/\D/g, "");
    return digits ? parseInt(digits) / 100 : 0;
  }

  function updateCusto(key: keyof Custos, raw: string) {
    update({ custos: { ...state.custos, [key]: parseMoney(raw) } });
  }

  const total = Object.values(state.custos).reduce((s, v) => s + v, 0);

  return (
    <div className="space-y-5">
      <p className="text-sm text-muted-foreground">
        Informe seus custos operacionais anuais estimados (em R$).
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {(Object.keys(CUSTOS_LABELS) as (keyof Custos)[]).map((key) => (
          <div key={key} className="space-y-1.5">
            <Label htmlFor={key} className="text-sm">{CUSTOS_LABELS[key]}</Label>
            <Input
              id={key}
              className="font-mono text-right"
              value={state.custos[key] > 0 ? fmt(state.custos[key]) : ""}
              placeholder="R$ 0,00"
              onChange={(e) => updateCusto(key, e.target.value)}
            />
          </div>
        ))}
      </div>

      {total > 0 && (
        <Card className="bg-muted/40">
          <CardContent className="pt-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Total Geral das Despesas</p>
              <p className="text-xs text-muted-foreground mt-0.5">Soma de todos os custos informados</p>
            </div>
            <p className="font-mono text-xl font-bold">{fmt(total)}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// Results Section
// ─────────────────────────────────────────────
function ResultsSection({
  result,
  onNova,
  onPainel,
}: {
  result: SimulationResult;
  onNova: () => void;
  onPainel: () => void;
}) {
  const melhorReforma = result.economia > 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2 pb-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-100 dark:bg-green-950/30 text-green-700 dark:text-green-400 text-xs font-medium">
          <CheckCircle2 className="w-3.5 h-3.5" /> Simulação concluída
        </div>
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight">Resultado da Simulação</h2>
        <p className="text-sm text-muted-foreground max-w-md mx-auto">
          {melhorReforma
            ? "O novo sistema tributário apresenta uma carga tributária menor para o seu e-commerce."
            : "Com os dados informados, o sistema atual pode ser mais vantajoso."}
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-blue-200 dark:border-blue-900">
          <CardContent className="pt-5 pb-4">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              Com a Reforma Tributária
            </p>
            <p className="text-2xl sm:text-3xl font-bold text-blue-600 dark:text-blue-400 font-mono tabular-nums">
              {pct(result.reformaCarga)}
            </p>
            <p className="text-xs text-muted-foreground mt-1">Carga média estimada</p>
          </CardContent>
        </Card>

        <Card className="border-slate-300 dark:border-slate-700">
          <CardContent className="pt-5 pb-4">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              Sistema Atual
            </p>
            <p className="text-2xl sm:text-3xl font-bold text-slate-600 dark:text-slate-300 font-mono tabular-nums">
              {pct(result.atualCarga)}
            </p>
            <p className="text-xs text-muted-foreground mt-1">Carga média estimada</p>
          </CardContent>
        </Card>

        <Card
          className={`border-2 ${
            melhorReforma
              ? "border-green-400 dark:border-green-700 bg-green-50 dark:bg-green-950/20"
              : "border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/20"
          }`}
        >
          <CardContent className="pt-5 pb-4">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              Economia Estimada
            </p>
            <p className={`text-xl sm:text-2xl font-bold font-mono tabular-nums ${
              melhorReforma ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"
            }`}>
              {fmt(Math.abs(result.economia))}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {melhorReforma ? "de redução anual" : "de custo adicional"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Comparativo */}
      <div>
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Comparativo</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            {
              label: "Reforma Tributária",
              valor: result.reformaTotal,
              carga: result.reformaCarga,
              vantagem: melhorReforma,
              icon: TrendingDown,
              color: "text-blue-600 dark:text-blue-400",
            },
            {
              label: "Sistema Atual",
              valor: result.atualTotal,
              carga: result.atualCarga,
              vantagem: !melhorReforma,
              icon: TrendingUp,
              color: "text-slate-600 dark:text-slate-300",
            },
          ].map((item) => (
            <Card
              key={item.label}
              className={`relative overflow-hidden ${
                item.vantagem ? "border-2 border-green-400 dark:border-green-700" : "opacity-70"
              }`}
            >
              {item.vantagem && (
                <div className="absolute top-2 right-2">
                  <Badge className="bg-green-500 hover:bg-green-500 text-white text-xs">Mais vantajoso</Badge>
                </div>
              )}
              {!item.vantagem && (
                <div className="absolute top-2 right-2">
                  <Badge variant="secondary" className="text-xs">Menos vantajoso</Badge>
                </div>
              )}
              <CardContent className="pt-5 pb-4">
                <item.icon className={`w-7 h-7 mb-3 ${item.vantagem ? "text-green-500" : "text-muted-foreground"}`} />
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mt-1">{item.label}</p>
                <p className={`text-xl font-bold font-mono tabular-nums mt-1 ${item.color}`}>{fmt(item.valor)}</p>
                <p className="text-xs text-muted-foreground mt-1">Carga: {pct(item.carga)}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Transition Timeline */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Evolução no Período de Transição (2026–2033)</CardTitle>
          <p className="text-xs text-muted-foreground">
            Cronograma conforme LC 214/2025 — 2026/2027: período de teste · 2028: CBS plena · 2033: IBS pleno
          </p>
        </CardHeader>
        <CardContent className="space-y-5">
          {/* Chart */}
          <div className="h-48 sm:h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={result.transicao} margin={{ top: 4, right: 4, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.5} />
                <XAxis dataKey="ano" tick={{ fontSize: 11 }} />
                <YAxis
                  tickFormatter={(v: number) =>
                    v >= 1_000_000 ? `R$${(v / 1_000_000).toFixed(1)}M`
                    : v >= 1_000 ? `R$${(v / 1_000).toFixed(0)}K`
                    : `R$${v}`
                  }
                  tick={{ fontSize: 10 }}
                  width={62}
                />
                <RechartsTooltip
                  formatter={(v: number) => [fmt(v)]}
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid hsl(var(--border))",
                    background: "hsl(var(--card))",
                    color: "hsl(var(--card-foreground))",
                    fontSize: "12px",
                  }}
                />
                <Legend iconSize={10} wrapperStyle={{ fontSize: "12px" }} />
                <Bar dataKey="ibs" name="IBS" fill="#3b82f6" radius={[3, 3, 0, 0]} maxBarSize={48} />
                <Bar dataKey="cbs" name="CBS" fill="#10b981" radius={[3, 3, 0, 0]} maxBarSize={48} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Table */}
          <div className="rounded-xl border border-border overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="bg-muted/50 border-b border-border">
                  <th className="text-left p-3 font-medium text-muted-foreground">Ano</th>
                  <th className="text-right p-3 font-medium text-muted-foreground text-blue-600 dark:text-blue-400">IBS</th>
                  <th className="text-right p-3 font-medium text-muted-foreground text-emerald-600 dark:text-emerald-400">CBS</th>
                  <th className="text-right p-3 font-medium text-muted-foreground">Total</th>
                </tr>
              </thead>
              <tbody>
                {result.transicao.map((row, i) => (
                  <tr
                    key={row.ano}
                    className={`border-b last:border-0 border-border transition-colors ${
                      i % 2 === 0 ? "" : "bg-muted/10"
                    } ${row.ano === 2033 ? "bg-blue-50 dark:bg-blue-950/20 font-semibold" : ""}`}
                  >
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <span>{row.ano}</span>
                        {row.ano <= 2027 && (
                          <Badge variant="secondary" className="text-xs hidden sm:inline-flex">Teste</Badge>
                        )}
                        {row.ano === 2028 && (
                          <Badge variant="outline" className="text-xs hidden sm:inline-flex text-blue-600 border-blue-300">CBS plena</Badge>
                        )}
                        {row.ano === 2033 && (
                          <Badge className="text-xs bg-blue-500 hover:bg-blue-500 text-white hidden sm:inline-flex">Pleno</Badge>
                        )}
                      </div>
                    </td>
                    <td className="p-3 text-right font-mono text-blue-600 dark:text-blue-400 tabular-nums">
                      {fmt(row.ibs)}
                    </td>
                    <td className="p-3 text-right font-mono text-emerald-600 dark:text-emerald-400 tabular-nums">
                      {fmt(row.cbs)}
                    </td>
                    <td className="p-3 text-right font-mono font-bold tabular-nums">{fmt(row.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex flex-col gap-3 pt-2">
        <Button onClick={onPainel} className="w-full gap-2 cursor-pointer h-12 text-base font-semibold">
          <Star className="w-4 h-4" /> Ver Painel Executivo
        </Button>
        <div className="flex flex-col sm:flex-row gap-3">
          <Button onClick={onNova} variant="outline" className="flex-1 gap-2 cursor-pointer">
            <RefreshCw className="w-4 h-4" /> Nova Simulação
          </Button>
          <Button variant="outline" className="flex-1 gap-2 cursor-pointer opacity-50" disabled>
            <Download className="w-4 h-4" /> Baixar PDF
          </Button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Main Page Component
// ─────────────────────────────────────────────
const INITIAL_STATE: FormState = {
  cnpj: "12.345.678/0001-90",
  razaoSocial: "",
  nomeFantasia: "",
  cnae: "",
  endereco: "",
  estado: "",
  cidade: "",
  operationType: "",
  itemOrigin: "",
  creditProfile: "",
  produtos: [],
  faturamento: [],
  custos: {
    cmv: 0,
    frete: 0,
    marketing: 0,
    plataformas: 0,
    taxasPagamento: 0,
    embalagens: 0,
    energiaOperacao: 0,
    outros: 0,
  },
};

function canProceed(step: number, state: FormState): boolean {
  switch (step) {
    case 0:
      return !!(state.cnpj.replace(/\D/g, "").length >= 14 && state.estado && state.cidade.trim());
    case 1:
      return !!(state.operationType && state.itemOrigin && state.creditProfile);
    case 2:
      return state.produtos.length > 0;
    case 3:
      return state.faturamento.reduce((s, f) => s + f.nacional + f.exportacao, 0) > 0;
    default:
      return true;
  }
}

function buildInitialState(profile?: ReturnType<typeof readCompanyProfile>): FormState {
  const seeds = profile ? buildSimulationSeeds(profile) : null;
  return {
    ...INITIAL_STATE,
    cnpj: profile?.cnpj ?? INITIAL_STATE.cnpj,
    razaoSocial: profile?.razaoSocial ?? "",
    nomeFantasia: profile?.nomeFantasia ?? "",
    cnae: profile?.cnae ?? "",
    endereco: profile?.endereco ?? "",
    estado: profile?.estado ?? "",
    cidade: profile?.cidade ?? "",
    operationType: profile?.operationType ?? "",
    itemOrigin: profile?.itemOrigin ?? "",
    creditProfile: profile?.creditProfile ?? "",
    produtos: seeds?.produtos ?? [],
    faturamento: seeds?.faturamento ?? [],
    custos: seeds?.custos ?? INITIAL_STATE.custos,
  };
}

export default function SimuladorPage() {
  const router = useRouter();
  const { addSimulation } = useSimulationStore();
  const { endTutorial } = useTutorialStore();
  const { setOpen } = useSidebarStore();
  const { isIniciante } = useUserPreferences();
  const [step, setStep] = useState(0);
  const [seededProfile, setSeededProfile] = useState<ReturnType<typeof readCompanyProfile>>(null);
  const [state, setState] = useState<FormState>(() => buildInitialState());
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [showResult, setShowResult] = useState(false);

  // Desativar tutorial durante a simulação
  useEffect(() => {
    endTutorial();
  }, [endTutorial]);

  useEffect(() => {
    const profile = readCompanyProfile();
    if (!profile) return;
    setSeededProfile(profile);
    setState(buildInitialState(profile));
  }, []);

  // Selecionar labels baseado no nível
  const labels = isIniciante ? LABEL_BY_LEVEL.iniciante : LABEL_BY_LEVEL.avancado;

  const update = useCallback((partial: Partial<FormState>) => {
    setState((prev) => ({ ...prev, ...partial }));
  }, []);

  function handleNext() {
    if (step === STEPS.length - 1) {
      setResult(calcularSimulacao(state));
      setShowResult(true);
      return;
    }
    setStep((s) => s + 1);
  }

  function handleBack() {
    if (showResult) { setShowResult(false); return; }
    setStep((s) => Math.max(0, s - 1));
  }

  function handleNova() {
    setState(buildInitialState(seededProfile));
    setResult(null);
    setShowResult(false);
    setStep(0);
  }

  function buildInputsSnapshot(): SimulationInputsSnapshot {
    return {
      nomeFantasia: state.nomeFantasia || state.razaoSocial,
      cnpj: state.cnpj,
      estado: state.estado,
      cidade: state.cidade,
      operationType: state.operationType || "b2c",
      itemOrigin: state.itemOrigin || "revenda",
      creditProfile: state.creditProfile || "medio",
      produtos: state.produtos.map((p) => p.nome),
      faturamentoTotal: state.faturamento.reduce(
        (total, item) => total + item.nacional + item.exportacao,
        0
      ),
      produtosDetalhados: state.produtos.map((p) => ({
        nome: p.nome,
        categoria: p.categoria,
        cestaBásica: p.cestaBásica,
        taxaReducao: p.taxaReducao,
        tipoProduto: p.tipoProduto,
      })),
      faturamentoPorCategoria: state.faturamento,
      custos: state.custos,
    };
  }

  function handlePainel() {
    if (result) {
      const snapshot = buildInputsSnapshot();
      addSimulation(result, snapshot);
    }
    setOpen(true);
    router.push("/dashboard");
  }

  const progress = showResult ? 100 : Math.round((step / STEPS.length) * 100);

  return (
    <div className="min-h-screen bg-background">
      {/* Sticky header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center shrink-0">
              <Calculator className="w-4 h-4 text-white" aria-hidden="true" />
            </div>
            <span className="font-bold text-sm tracking-tight">TaxLens</span>
            <Badge variant="secondary" className="text-xs hidden sm:inline-flex">Simulador</Badge>
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-1">
            {/* Disclaimer */}
            <Tooltip>
              <TooltipTrigger
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-help"
                aria-label="Informações e limitações do simulador"
              >
                <HelpCircle className="w-4 h-4" />
              </TooltipTrigger>
              <TooltipContent
                side="bottom"
                align="end"
                className="max-w-sm p-0 overflow-hidden shadow-lg"
                sideOffset={8}
              >
                <div className="px-4 py-3 border-b border-border bg-muted/50">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Sobre este simulador
                  </p>
                </div>
                <div className="p-4 space-y-3">
                  {DISCLAIMER_ITEMS.map((d) => (
                    <div key={d.title}>
                      <p className="text-xs font-semibold mb-0.5">{d.title}</p>
                      <p className="text-xs text-muted-foreground leading-relaxed">{d.text}</p>
                    </div>
                  ))}
                </div>
              </TooltipContent>
            </Tooltip>

            <ThemeToggle />
          </div>
        </div>

        {/* Progress bar */}
        <Progress value={progress} className="h-0.5 rounded-none" />
      </header>

      {/* Main content */}
      <main className="max-w-2xl mx-auto px-4 py-8 pb-16">
        {!showResult && (
          <>
            {/* Step header */}
            <div className="mb-7">
              <div className="flex items-start justify-between gap-3 mb-5">
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">
                    Etapa {step + 1} de {STEPS.length}
                  </p>
                    <h1 className="text-lg sm:text-xl font-bold tracking-tight">{STEPS[step].label}</h1>
                </div>
                <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-950/40 flex items-center justify-center shrink-0">
                  {React.createElement(STEPS[step].icon, {
                    className: "w-5 h-5 text-blue-600 dark:text-blue-400",
                    "aria-hidden": "true",
                  })}
                </div>
              </div>

              {/* Step progress dots */}
              <div className="flex items-center gap-1">
                {STEPS.map((_, i) => (
                  <div
                    key={i}
                    className={`h-1.5 rounded-full flex-1 transition-all duration-300 ${
                      i <= step ? "bg-blue-500" : "bg-muted"
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Step card */}
            <Card className="shadow-sm border-border">
              <CardContent className="pt-6 pb-6">
                {step === 0 && <StepPersonalidade state={state} update={update} labels={labels} />}
                {step === 1 && <StepEstrutura state={state} update={update} />}
                {step === 2 && <StepProdutos state={state} update={update} />}
                {step === 3 && <StepFaturamento state={state} update={update} labels={labels} />}
                {step === 4 && <StepCustos state={state} update={update} />}
              </CardContent>
            </Card>

            {/* Navigation */}
            <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row">
              {step > 0 && (
                <Button
                  variant="outline"
                  onClick={handleBack}
                  className="gap-1.5 cursor-pointer w-full sm:w-auto"
                  aria-label="Etapa anterior"
                >
                  <ChevronLeft className="w-4 h-4" /> Voltar
                </Button>
              )}
              <Button
                onClick={handleNext}
                disabled={!canProceed(step, state)}
                className="w-full flex-1 gap-1.5 cursor-pointer"
              >
                {step === STEPS.length - 1 ? (
                  <>
                    <Calculator className="w-4 h-4" /> Calcular Simulação
                  </>
                ) : (
                  <>
                    Continuar <ChevronRight className="w-4 h-4" />
                  </>
                )}
              </Button>
            </div>
          </>
        )}

        {showResult && result && (
          <>
            <div className="mb-5">
              <Button
                variant="ghost"
                onClick={handleBack}
                className="gap-1.5 cursor-pointer -ml-2 text-muted-foreground hover:text-foreground"
              >
                <ChevronLeft className="w-4 h-4" /> Editar dados
              </Button>
            </div>
            <ResultsSection result={result} onNova={handleNova} onPainel={handlePainel} />
          </>
        )}
      </main>
    </div>
  );
}
