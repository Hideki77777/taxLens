import type {
  CompanyProfile,
  CompanyProfileCostSeed,
  CompanyProfileProductSeed,
  CompanyProfileRevenueSeed,
} from "@/lib/types";
import { formatCNPJ } from "@/lib/utils";

export const COMPANY_PROFILE_STORAGE_KEY = "taxlens_company_profile";

const DEFAULT_COSTS: CompanyProfileCostSeed = {
  cmv: 0,
  frete: 0,
  marketing: 0,
  plataformas: 0,
  taxasPagamento: 0,
  embalagens: 0,
  energiaOperacao: 0,
  outros: 0,
};

const MOCK_COMPANIES: Record<string, CompanyProfile> = {
  "12345678000190": {
    cnpj: formatCNPJ("12345678000190"),
    razaoSocial: "Nova Era Commerce Ltda",
    nomeFantasia: "Nova Era Shop",
    cnae: "47.89-0-99 - Comércio varejista especializado",
    endereco: "Av. José de Souza Campos, 900 - Cambuí",
    estado: "SP",
    cidade: "Campinas",
    companySize: "me_epp",
    taxRegime: "simples",
    annualRevenue: 3200000,
    operationType: "b2c",
    itemOrigin: "revenda",
    creditProfile: "medio",
    products: [
      { nome: "Kit skincare premium", categoria: "Cosméticos", cestaBasica: false, tipoProduto: "Revenda", taxaReducao: 0 },
      { nome: "Linha casual feminina", categoria: "Moda", cestaBasica: false, tipoProduto: "Revenda", taxaReducao: 0 },
    ],
    revenue: [
      { categoria: "Cosméticos", nacional: 1800000, exportacao: 0 },
      { categoria: "Moda", nacional: 1400000, exportacao: 0 },
    ],
    costs: {
      cmv: 1260000,
      frete: 160000,
      marketing: 240000,
      plataformas: 72000,
      taxasPagamento: 96000,
      embalagens: 55000,
      energiaOperacao: 18000,
      outros: 42000,
    },
    source: "mock",
  },
  "98765432000110": {
    cnpj: formatCNPJ("98765432000110"),
    razaoSocial: "Atlântica Foods S.A.",
    nomeFantasia: "Atlântica Foods",
    cnae: "10.99-6-99 - Fabricação de alimentos preparados",
    endereco: "Rod. BR-101, Km 82 - Distrito Industrial",
    estado: "PE",
    cidade: "Recife",
    companySize: "media",
    taxRegime: "real",
    annualRevenue: 28600000,
    operationType: "b2b",
    itemOrigin: "fabricacao_propria",
    creditProfile: "alto",
    products: [
      { nome: "Mix de granolas", categoria: "Alimentos", cestaBasica: true, tipoProduto: "Produção própria", taxaReducao: 100 },
      { nome: "Snack proteico", categoria: "Suplementos", cestaBasica: false, tipoProduto: "Produção própria", taxaReducao: 20 },
    ],
    revenue: [
      { categoria: "Alimentos", nacional: 16400000, exportacao: 1200000 },
      { categoria: "Suplementos", nacional: 10200000, exportacao: 800000 },
    ],
    costs: {
      cmv: 11900000,
      frete: 1480000,
      marketing: 920000,
      plataformas: 180000,
      taxasPagamento: 320000,
      embalagens: 410000,
      energiaOperacao: 690000,
      outros: 540000,
    },
    source: "mock",
  },
  "55443322000166": {
    cnpj: formatCNPJ("55443322000166"),
    razaoSocial: "Horizonte Tech Imports Ltda",
    nomeFantasia: "Horizonte Tech",
    cnae: "46.52-4-00 - Comércio atacadista de componentes eletrônicos",
    endereco: "Rua Lauro Müller, 120 - Botafogo",
    estado: "RJ",
    cidade: "Rio de Janeiro",
    companySize: "grande",
    taxRegime: "presumido",
    annualRevenue: 84200000,
    operationType: "marketplace",
    itemOrigin: "importado",
    creditProfile: "medio",
    products: [
      { nome: "Smartwatch premium", categoria: "Eletrônicos", cestaBasica: false, tipoProduto: "Importado", taxaReducao: 0 },
      { nome: "Hub domótico", categoria: "Casa e Decoração", cestaBasica: false, tipoProduto: "Importado", taxaReducao: 0 },
    ],
    revenue: [
      { categoria: "Eletrônicos", nacional: 54800000, exportacao: 3400000 },
      { categoria: "Casa e Decoração", nacional: 24200000, exportacao: 1800000 },
    ],
    costs: {
      cmv: 41200000,
      frete: 3900000,
      marketing: 2100000,
      plataformas: 520000,
      taxasPagamento: 1150000,
      embalagens: 280000,
      energiaOperacao: 160000,
      outros: 740000,
    },
    source: "mock",
  },
};

function cleanCnpj(value: string): string {
  return value.replace(/\D/g, "").slice(0, 14);
}

function reductionByCategory(category: string): number {
  if (category === "Alimentos") return 60;
  if (category === "Suplementos" || category === "Pet Shop") return 20;
  return 0;
}

function buildFallbackProducts(seed: number): CompanyProfileProductSeed[] {
  const catalog = [
    { nome: "Linha casual premium", categoria: "Moda", tipoProduto: "Revenda" },
    { nome: "Sérum facial", categoria: "Cosméticos", tipoProduto: "Revenda" },
    { nome: "Snack funcional", categoria: "Alimentos", tipoProduto: "Produção própria" },
    { nome: "Acessório smart home", categoria: "Casa e Decoração", tipoProduto: "Importado" },
    { nome: "Acessório pet", categoria: "Pet Shop", tipoProduto: "Revenda" },
  ];
  const first = catalog[seed % catalog.length];
  const second = catalog[(seed + 2) % catalog.length];
  return [first, second].map((item) => ({
    nome: item.nome,
    categoria: item.categoria,
    tipoProduto: item.tipoProduto,
    cestaBasica: item.categoria === "Alimentos",
    taxaReducao: item.categoria === "Alimentos" ? 100 : reductionByCategory(item.categoria),
  }));
}

function buildFallbackRevenue(products: CompanyProfileProductSeed[], annualRevenue: number): CompanyProfileRevenueSeed[] {
  const firstShare = Math.round(annualRevenue * 0.62);
  return [
    { categoria: products[0].categoria, nacional: firstShare, exportacao: 0 },
    { categoria: products[1].categoria, nacional: annualRevenue - firstShare, exportacao: 0 },
  ];
}

function buildFallbackCosts(annualRevenue: number): CompanyProfileCostSeed {
  return {
    cmv: Math.round(annualRevenue * 0.38),
    frete: Math.round(annualRevenue * 0.05),
    marketing: Math.round(annualRevenue * 0.06),
    plataformas: Math.round(annualRevenue * 0.018),
    taxasPagamento: Math.round(annualRevenue * 0.028),
    embalagens: Math.round(annualRevenue * 0.012),
    energiaOperacao: Math.round(annualRevenue * 0.006),
    outros: Math.round(annualRevenue * 0.02),
  };
}

function buildFallbackCompany(rawCnpj: string): CompanyProfile {
  const clean = cleanCnpj(rawCnpj);
  const seed = Number(clean.slice(-4)) || 1;
  const companySize =
    seed % 4 === 0 ? "grande" : seed % 3 === 0 ? "media" : seed % 2 === 0 ? "me_epp" : "mei";
  const taxRegime =
    companySize === "grande" ? "real" : companySize === "media" ? "presumido" : "simples";
  const stateOptions = [
    { estado: "SP", cidade: "São Paulo" },
    { estado: "MG", cidade: "Belo Horizonte" },
    { estado: "PR", cidade: "Curitiba" },
    { estado: "BA", cidade: "Salvador" },
    { estado: "GO", cidade: "Goiânia" },
  ];
  const location = stateOptions[seed % stateOptions.length];
  const annualRevenueMap: Record<string, number> = {
    mei: 81000,
    me_epp: 2400000,
    media: 18600000,
    grande: 94000000,
  };
  const annualRevenue = annualRevenueMap[companySize];
  const products = buildFallbackProducts(seed);
  const revenue = buildFallbackRevenue(products, annualRevenue);

  return {
    cnpj: formatCNPJ(clean),
    razaoSocial: `Empresa Demo ${clean.slice(0, 4)} Ltda`,
    nomeFantasia: `TaxLens Demo ${clean.slice(0, 3)}`,
    cnae: "47.89-0-99 - Comércio varejista especializado",
    endereco: `Av. Demo, ${100 + (seed % 900)} - Centro`,
    estado: location.estado,
    cidade: location.cidade,
    companySize,
    taxRegime,
    annualRevenue,
    operationType: companySize === "grande" ? "marketplace" : companySize === "media" ? "b2b" : "b2c",
    itemOrigin: companySize === "media" ? "fabricacao_propria" : companySize === "grande" ? "importado" : "revenda",
    creditProfile: companySize === "grande" ? "medio" : companySize === "media" ? "alto" : "baixo",
    products,
    revenue,
    costs: buildFallbackCosts(annualRevenue),
    source: "mock",
  };
}

export function lookupCompanyProfileByCnpj(cnpj: string): CompanyProfile | null {
  const clean = cleanCnpj(cnpj);
  if (clean.length !== 14) return null;
  return MOCK_COMPANIES[clean] ?? buildFallbackCompany(clean);
}

export function saveCompanyProfile(profile: CompanyProfile) {
  localStorage.setItem(COMPANY_PROFILE_STORAGE_KEY, JSON.stringify(profile));
}

export function readCompanyProfile(): CompanyProfile | null {
  const raw = localStorage.getItem(COMPANY_PROFILE_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as CompanyProfile;
  } catch {
    return null;
  }
}

export function clearCompanyProfile() {
  localStorage.removeItem(COMPANY_PROFILE_STORAGE_KEY);
}

export function buildSimulationSeeds(profile: CompanyProfile) {
  return {
    produtos: profile.products.map((product, index) => ({
      id: `seed-${index + 1}`,
      nome: product.nome,
      categoria: product.categoria,
      cestaBásica: product.cestaBasica,
      taxaReducao: product.taxaReducao,
      tipoProduto: product.tipoProduto,
    })),
    faturamento: profile.revenue,
    custos: profile.costs ?? DEFAULT_COSTS,
  };
}
