// ─── Core Tax Engine Types (Official SERPRO Format) ──────────────────────────

/**
 * Componentes da base de cálculo que INTEGRAM
 * (somam para formar a base)
 */
export interface ComponenteBaseCalculoInput {
  valorBem: number;
  ajusteAcrescimos?: number;
  juros?: number;
  multas?: number;
  encargos?: number;
  frete?: number;
  impostoSeletivo?: number;
  outrosTributos?: number;
  demaisImportancias?: number;
}

/**
 * Componentes que NÃO integram a base (são subtraídos)
 */
export interface ComponentesNaoIntegram {
  icms?: number;
  iss?: number;
  pis?: number;
  pisImportacao?: number;
  cofins?: number;
  cofinsImportacao?: number;
  cosip?: number;
  ipi?: number;
  descontoIncondicional?: number;
}

/**
 * Imposto Seletivo com sub-campos
 */
export interface ImpostoSeletivoInput {
  cst: string;
  cClassTrib: string;
  baseCalculo: number;
  quantidade?: number;
  unidade?: string;
  aliquotaAdValorem?: number; // em %
  aliquotaAdRem?: number; // por unidade
  valorImpostoSeletivoInformado?: number;
}

/**
 * Tributação Regular (reclassificação opcional)
 */
export interface TributacaoRegularInput {
  cst: string;
  cClassTrib: string;
}

/**
 * Item da Operação de Consumo
 */
export interface ItemOperacaoInput {
  numero: number;
  ncm?: string;
  nbs?: string;
  cst: string; // OBRIGATÓRIO - 3 dígitos
  cClassTrib: string; // OBRIGATÓRIO - 6 dígitos
  baseCalculo: number;
  quantidade?: number;
  unidade?: string;
  componentesIntegram?: ComponenteBaseCalculoInput;
  componentesNaoIntegram?: ComponentesNaoIntegram;
  impostoSeletivo?: ImpostoSeletivoInput;
  tributacaoRegular?: TributacaoRegularInput;
}

/**
 * Operação de Consumo de Bens e Serviços (Input Principal)
 * Baseada no ROC (Relatório de Operação Consumo) oficial do SERPRO
 */
export interface TaxCalculationInput {
  id: string; // UUID do ROC
  versao: string; // ex: "0.0.1"
  dhFatoGerador: string; // ISO 8601 datetime em UTC - OBRIGATÓRIO
  municipio: number; // Código IBGE
  uf: string; // ex: "RS"
  itens: ItemOperacaoInput[]; // OBRIGATÓRIO - pelo menos 1 item

  // Campos legados (backward compatibility)
  ncm?: string;
  description?: string;
  baseValue?: number;
  state?: string;
  municipality?: string;
  sector?: string;
  year?: number;
  isService?: boolean;
}

/**
 * Créditos tributários desdobrados
 */
export interface TaxCredits {
  recoverable: number;
  nonRecoverable: number;
  total: number;
  inputCredits: number;
  employeeCredits: number;
}

/**
 * Créditos no novo formato (conforme Python)
 */
export interface CreditosTributarios {
  recuperavel: number;
  naoRecuperavel: number;
  total: number;
}

export interface TaxBreakdown {
  cbs: number;
  cbsRate: number;
  ibsState: number;
  ibsStateRate: number;
  ibsMunicipal: number;
  ibsMunicipalRate: number;
  selectiveImposto: number;
  selectiveRate: number;
  totalTax: number;
  effectiveRate: number;
  netTax: number;
  credits: TaxCredits;
}

/**
 * Resultado de cálculo para um item CBS/IBS (novo formato)
 */
export interface ResultadoCalculoCbs {
  baseCalculo: number;
  aliquota: number;
  aliquotaEfetiva: number;
  tributoCalculado: number;
  tributoDue: number;
  percentualDiferimento: number;
  valorDiferimento: number;
  memoriaCalculo: Record<string, any>;
}

export interface TaxComparison {
  currentSystem: {
    pis: number;
    cofins: number;
    icms: number;
    iss: number;
    total: number;
    effectiveRate: number;
  };
  newSystem: {
    cbs: number;
    ibs: number;
    total: number;
    effectiveRate: number;
  };
  delta: number;
  deltaPercentage: number;
  isReduction: boolean;
}

/**
 * Comparativa com sistema atual (novo formato)
 */
export interface ComparativaSistemaAtual {
  pis: number;
  cofins: number;
  icms: number;
  iss: number;
  totalAtual: number;
  taxaEfetivaAtual: number;
  novoTotal: number;
  taxaEfetivaNova: number;
  delta: number;
  deltaPercentual: number;
}

export type InsightType = "warning" | "opportunity" | "info" | "critical";
export type InsightImpact = "high" | "medium" | "low";

export interface TaxInsight {
  id: string;
  type: InsightType;
  title: string;
  description: string;
  impact: InsightImpact;
  actionLabel?: string;
}

export interface TransitionPhase {
  year: number;
  phase: string;
  cbsRate: number;
  ibsRate: number;
  pisCofinsReduction: number;
  icmsIssReduction: number;
  isTestingPhase: boolean;
  label: string;
  description: string;
}

export interface TaxCalculationResult {
  id: string;
  createdAt: string;
  input: TaxCalculationInput;
  breakdown: TaxBreakdown;
  comparison: TaxComparison;
  insights: TaxInsight[];
  timeline: TransitionPhase[];
}

/**
 * Resultado completo da operação (novo formato oficial)
 */
export interface ResultadoOperacao {
  id: string;
  dhCriacao: string;
  operacaoInput: TaxCalculationInput;
  resultadosPorItem: ResultadoCalculoCbs[];
  cbsTotal: number;
  ibsTotal: number;
  impostoSeletivoTotal: number;
  totalTributos: number;
  creditos: CreditosTributarios;
  comparativaSistemaAtual?: ComparativaSistemaAtual;
  alertas?: Array<Record<string, any>>;
}

// ─── Dashboard & KPI Types ────────────────────────────────────────────────────

export interface KPIMetric {
  label: string;
  value: number;
  formatted: string;
  variation: number;
  variationLabel: string;
  trend: "up" | "down" | "stable";
  isPositiveWhenUp: boolean;
}

export interface DashboardData {
  kpis: {
    estimatedBurden: KPIMetric;
    averageRate: KPIMetric;
    recoverableCredits: KPIMetric;
  };
  recentSimulations: SimulationSummary[];
  monthlyTrend: MonthlyTrendPoint[];
}

export interface MonthlyTrendPoint {
  month: string;
  cbs: number;
  ibs: number;
  total: number;
}

// ─── Simulation History ───────────────────────────────────────────────────────

export interface SimulationSummary {
  id: string;
  createdAt: string;
  ncm: string;
  description: string;
  baseValue: number;
  totalTax: number;
  effectiveRate: number;
  state: string;
  hasCriticalInsight: boolean;
}

// ─── NCM Product ─────────────────────────────────────────────────────────────

export interface NCMProduct {
  ncm: string;
  description: string;
  category: string;
  isSelectiveSubject: boolean;
  estimatedSelectiveRate: number;
  sector: string;
}

// ─── User & Auth ──────────────────────────────────────────────────────────────

export type UserPlan = "free" | "profissional" | "enterprise";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  cnpj: string;
  company: string;
  plan: UserPlan;
  createdAt: string;
  simulationsCount: number;
  avatarUrl?: string;
}

// ─── AI Assistant ─────────────────────────────────────────────────────────────

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
  relatedSimulationId?: string;
}

// ─── API Responses ────────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
  errors?: string[];
}

export interface TaxEngineApiRequest {
  ncm: string;
  description: string;
  baseValue: number;
  state: string;
  municipality: string;
  sector: string;
  year?: number;
  isService?: boolean;
}

// ─── Simulation Result (Wizard Output) ────────────────────────────────────────

export interface TransicaoPoint {
  ano: number;
  total: number;
  ibs: number;
  cbs: number;
}

export interface ReceitaAtualizadaPoint {
  ano: number;
  receita: number;
  inflacao: number;
  crescimento: number;
  receitaAtualizada: number;
}

export interface SimulationResult {
  reformaCarga: number;
  atualCarga: number;
  economia: number;
  faturamentoTotal: number;
  reformaTotal: number;
  atualTotal: number;
  transicao: TransicaoPoint[];
  economiaTotal2033: number;
  receitaAtualizada: ReceitaAtualizadaPoint[];
}

// ─── Simulation Inputs Snapshot ────────────────────────────────────────────────

export interface ProdutoSnapshot {
  nome: string;
  categoria: string;
  cestaBásica: boolean;
  taxaReducao: number;
  tipoProduto: string;
}

export interface FaturamentoSnapshot {
  categoria: string;
  nacional: number;
  exportacao: number;
}

export interface CustosSnapshot {
  cmv: number;
  frete: number;
  marketing: number;
  plataformas: number;
  taxasPagamento: number;
  embalagens: number;
  energiaOperacao: number;
  outros: number;
}

export type OperationType = "b2b" | "b2c" | "exportacao" | "marketplace";
export type ItemOrigin = "revenda" | "fabricacao_propria" | "importado";
export type CreditProfile = "alto" | "medio" | "baixo";

export interface SimulationInputsSnapshot {
  nomeFantasia: string;
  cnpj: string;
  estado: string;
  cidade: string;
  operationType: OperationType;
  itemOrigin: ItemOrigin;
  creditProfile: CreditProfile;
  produtos: string[];
  faturamentoTotal: number;
  produtosDetalhados: ProdutoSnapshot[];
  faturamentoPorCategoria: FaturamentoSnapshot[];
  custos: CustosSnapshot;
}

// ─── Stored Simulation ─────────────────────────────────────────────────────────

export interface StoredSimulation {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  inputs: SimulationInputsSnapshot;
  result: SimulationResult;
}

// ─── User Level & Tutorial ────────────────────────────────────────────────────────

export type UserLevel = "iniciante" | "intermediario" | "avancado";

export interface CompanyProfileProductSeed {
  nome: string;
  categoria: string;
  cestaBasica: boolean;
  tipoProduto: string;
  taxaReducao: number;
}

export interface CompanyProfileRevenueSeed {
  categoria: string;
  nacional: number;
  exportacao: number;
}

export interface CompanyProfileCostSeed {
  cmv: number;
  frete: number;
  marketing: number;
  plataformas: number;
  taxasPagamento: number;
  embalagens: number;
  energiaOperacao: number;
  outros: number;
}

export interface CompanyProfile {
  cnpj: string;
  razaoSocial: string;
  nomeFantasia: string;
  cnae: string;
  endereco: string;
  estado: string;
  cidade: string;
  companySize: string;
  taxRegime: string;
  annualRevenue: number;
  operationType: OperationType;
  itemOrigin: ItemOrigin;
  creditProfile: CreditProfile;
  products: CompanyProfileProductSeed[];
  revenue: CompanyProfileRevenueSeed[];
  costs: CompanyProfileCostSeed;
  source: "mock";
}

/**
 * Dados de onboarding persistidos
 */
export interface OnboardingData {
  cnpj: string;
  razaoSocial?: string;
  nomeFantasia?: string;
  cnae?: string;
  estado?: string;
  cidade?: string;
  role: string;
  companySize: string;
  taxRegime: string;
  knowledgeLevel: UserLevel;
  completedAt: string;
  tutorialCompleted?: boolean; // marca se o tutorial guiado foi concluído
}

/**
 * Configuração de um step do tutorial (coach mark)
 */
export interface TutorialStepConfig {
  id: string;
  targetId: string; // data-tutorial-id do elemento alvo
  title: string;
  description: string;
  position: "top" | "bottom" | "left" | "right";
  route?: string; // rota onde o step deve estar visível (ex: "/dashboard")
}
