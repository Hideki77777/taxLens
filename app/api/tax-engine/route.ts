import { NextRequest, NextResponse } from "next/server";
import type {
  TaxCalculationResult,
  TaxInsight,
  TransitionPhase,
  TaxEngineApiRequest,
} from "@/lib/types";
import { IBS_STATE_RATES } from "@/lib/utils";

// ─── Tax Reform Constants (Lei Complementar 214/2025) ─────────────────────────

const CBS_FULL_RATE = 8.8; // % - Contribuição sobre Bens e Serviços (federal)
const IBS_MUNICIPAL_RATE = 0.1; // % - base municipal do IBS
const SELECTIVE_CATEGORIES: Record<string, number> = {
  tabaco: 100,
  bebidas_alcoolicas: 60,
  veiculos: 25,
  aviacao: 10,
  mineracao: 15,
  agrotoxicos: 20,
  armas: 50,
};

// Transition Timeline 2026-2033

const TRANSITION_TIMELINE: TransitionPhase[] = [
  {
    year: 2026, phase: "Teste", cbsRate: 0.9, ibsRate: 0.1,
    pisCofinsReduction: 0, icmsIssReduction: 0, isTestingPhase: true,
    label: "Fase Teste", description: "CBS e IBS em alíquotas reduzidas para calibração do sistema.",
  },
  {
    year: 2027, phase: "Teste", cbsRate: 0.9, ibsRate: 0.1,
    pisCofinsReduction: 0, icmsIssReduction: 0, isTestingPhase: true,
    label: "Fase Teste", description: "Continuidade dos testes com compensação integral na apuração.",
  },
  {
    year: 2028, phase: "Transição", cbsRate: 8.8, ibsRate: 5.0,
    pisCofinsReduction: 100, icmsIssReduction: 10, isTestingPhase: false,
    label: "Transição I", description: "CBS entra em vigor plena. IBS começa em 5% com reduções de ICMS/ISS.",
  },
  {
    year: 2029, phase: "Transição", cbsRate: 8.8, ibsRate: 10.0,
    pisCofinsReduction: 100, icmsIssReduction: 20, isTestingPhase: false,
    label: "Transição II", description: "IBS sobe para 10%. Empresas devem adaptar precificação.",
  },
  {
    year: 2030, phase: "Transição", cbsRate: 8.8, ibsRate: 20.0,
    pisCofinsReduction: 100, icmsIssReduction: 40, isTestingPhase: false,
    label: "Transição III", description: "IBS atinge 20%. Ponto crítico de impacto para setores intermediários.",
  },
  {
    year: 2031, phase: "Transição", cbsRate: 8.8, ibsRate: 30.0,
    pisCofinsReduction: 100, icmsIssReduction: 60, isTestingPhase: false,
    label: "Transição IV", description: "IBS em 30%. Oportunidades de crédito começam a superar ônus.",
  },
  {
    year: 2032, phase: "Transição", cbsRate: 8.8, ibsRate: 40.0,
    pisCofinsReduction: 100, icmsIssReduction: 80, isTestingPhase: false,
    label: "Transição V", description: "IBS em 40%. Quase totalidade dos créditos de ICMS/ISS extintos.",
  },
  {
    year: 2033, phase: "Pleno", cbsRate: 8.8, ibsRate: 26.5,
    pisCofinsReduction: 100, icmsIssReduction: 100, isTestingPhase: false,
    label: "Reforma Plena", description: "Sistema dual IVA totalmente vigente. ICMS, ISS, PIS e COFINS extintos.",
  },
];

// ─── Core Calculation Engine ──────────────────────────────────────────────────

function calculateTaxes(req: TaxEngineApiRequest): TaxCalculationResult {
  const year = req.year ?? 2028;
  const phase = TRANSITION_TIMELINE.find((p) => p.year === year) ?? TRANSITION_TIMELINE[2];

  const stateIbsRate = IBS_STATE_RATES[req.state] ?? 17.0;
  const effectiveIbsStateRate = (stateIbsRate * phase.ibsRate) / 100;
  const effectiveIbsMunicipalRate = (IBS_MUNICIPAL_RATE * phase.ibsRate) / 100;
  const effectiveCbsRate = (CBS_FULL_RATE * phase.cbsRate) / CBS_FULL_RATE;

  // Selective Imposto
  const selectiveRate = SELECTIVE_CATEGORIES[req.sector?.toLowerCase()] ?? 0;
  const selectiveTax = (req.baseValue * selectiveRate) / 100;

  // CBS - incide sobre base + IS
  const taxableBase = req.baseValue + selectiveTax;
  const cbs = (taxableBase * effectiveCbsRate) / 100;
  const ibsState = (taxableBase * effectiveIbsStateRate) / 100;
  const ibsMunicipal = (taxableBase * effectiveIbsMunicipalRate) / 100;

  const totalTax = cbs + ibsState + ibsMunicipal + selectiveTax;
  const effectiveRate = (totalTax / req.baseValue) * 100;

  // Credits simulation (input credits ~40% of CBS+IBS for B2B)
  const inputCredits = (cbs + ibsState + ibsMunicipal) * 0.4;
  const employeeCredits = req.isService ? cbs * 0.2 : 0;
  const totalCredits = inputCredits + employeeCredits;
  const netTax = Math.max(0, totalTax - totalCredits);

  // Current system comparison
  const currentPis = (req.baseValue * 1.65) / 100;
  const currentCofins = (req.baseValue * 7.6) / 100;
  const currentIcms = req.isService ? 0 : (req.baseValue * 18) / 100;
  const currentIss = req.isService ? (req.baseValue * 5) / 100 : 0;
  const currentTotal = currentPis + currentCofins + currentIcms + currentIss;
  const currentRate = (currentTotal / req.baseValue) * 100;

  const delta = totalTax - currentTotal;
  const deltaPercentage = currentTotal > 0 ? (delta / currentTotal) * 100 : 0;

  // Insight Engine - business-impact alerts
  const insights: TaxInsight[] = [];

  if (effectiveRate > currentRate + 3) {
    insights.push({
      id: "margin-impact",
      type: "critical",
      title: "Atenção: Margem significativamente impactada",
      description: `A carga tributária aumentará ${deltaPercentage.toFixed(1)}% com a reforma plena. Revise a estrutura de precificação para manter competitividade.`,
      impact: "high",
      actionLabel: "Simular cenário alternativo",
    });
  }

  if (totalCredits > totalTax * 0.3) {
    insights.push({
      id: "credit-opportunity",
      type: "opportunity",
      title: "Alta oportunidade de crédito identificada",
      description: `${formatBRL(totalCredits)} em créditos recuperáveis de CBS/IBS. Seu modelo de negócio B2B se beneficia especialmente do sistema não-cumulativo.`,
      impact: "high",
      actionLabel: "Ver detalhes dos créditos",
    });
  }

  if (selectiveRate > 0) {
    insights.push({
      id: "selective-imposto",
      type: "warning",
      title: `Imposto Seletivo aplicável: ${selectiveRate}%`,
      description: `O setor de "${req.sector}" está sujeito ao Imposto Seletivo. Avalie possibilidades de reformulação de produto ou reclassificação NCM.`,
      impact: selectiveRate > 30 ? "high" : "medium",
    });
  }

  if (phase.isTestingPhase) {
    insights.push({
      id: "testing-phase",
      type: "info",
      title: "Período de calibração: alíquotas reduzidas",
      description: "Em 2026-2027, CBS e IBS operam em alíquotas de teste (compensadas). Use este período para adaptar sistemas fiscais sem impacto financeiro real.",
      impact: "medium",
    });
  }

  if (Math.abs(deltaPercentage) < 3) {
    insights.push({
      id: "neutral-impact",
      type: "info",
      title: "Impacto neutro da reforma",
      description: "A variação da carga tributária para este produto/serviço é mínima. Foque em otimizar o aproveitamento de créditos para ganho líquido.",
      impact: "low",
    });
  }

  return {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    input: { ...req, year, isService: req.isService ?? false } as any,
    breakdown: {
      cbs,
      cbsRate: effectiveCbsRate,
      ibsState,
      ibsStateRate: effectiveIbsStateRate,
      ibsMunicipal,
      ibsMunicipalRate: effectiveIbsMunicipalRate,
      selectiveImposto: selectiveTax,
      selectiveRate,
      totalTax,
      effectiveRate,
      netTax,
      credits: {
        recoverable: inputCredits,
        nonRecoverable: totalCredits - inputCredits,
        total: totalCredits,
        inputCredits,
        employeeCredits,
      },
    },
    comparison: {
      currentSystem: {
        pis: currentPis,
        cofins: currentCofins,
        icms: currentIcms,
        iss: currentIss,
        total: currentTotal,
        effectiveRate: currentRate,
      },
      newSystem: {
        cbs,
        ibs: ibsState + ibsMunicipal,
        total: totalTax,
        effectiveRate,
      },
      delta,
      deltaPercentage,
      isReduction: delta < 0,
    },
    insights,
    timeline: TRANSITION_TIMELINE,
  };
}

function formatBRL(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

// ─── Route Handlers ───────────────────────────────────────────────────────────

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as TaxEngineApiRequest;

    if (!body.ncm || !body.baseValue || !body.state) {
      return NextResponse.json(
        { success: false, message: "Campos obrigatórios: ncm, baseValue, state" },
        { status: 400 }
      );
    }

    if (body.baseValue <= 0) {
      return NextResponse.json(
        { success: false, message: "O valor base deve ser maior que zero" },
        { status: 400 }
      );
    }

    // Simulate API latency (in production, call consumo.tributos.gov.br)
    await new Promise((resolve) => setTimeout(resolve, 120));

    const result = calculateTaxes(body);

    return NextResponse.json({ success: true, data: result }, { status: 200 });
  } catch {
    return NextResponse.json(
      { success: false, message: "Erro interno no motor tributário" },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    success: true,
    data: {
      version: "1.0.0",
      engine: "TaxLens CBS/IBS Engine",
      reform: "LC 214/2025",
      availableYears: TRANSITION_TIMELINE.map((p) => p.year),
      cbsFullRate: CBS_FULL_RATE,
      ibsMunicipalRate: IBS_MUNICIPAL_RATE,
    },
  });
}
