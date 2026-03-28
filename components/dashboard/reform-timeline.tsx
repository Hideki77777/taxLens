"use client";

import { CheckCircle2, Clock, AlertCircle } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { TransitionPhase } from "@/lib/types";

const timelineData: TransitionPhase[] = [
  {
    year: 2026, phase: "Teste", cbsRate: 0.9, ibsRate: 0.1,
    pisCofinsReduction: 0, icmsIssReduction: 0, isTestingPhase: true,
    label: "Fase de Testes",
    description: "CBS 0,9% + IBS 0,1% (compensados). Período de calibração sem impacto financeiro real.",
  },
  {
    year: 2027, phase: "Teste", cbsRate: 0.9, ibsRate: 0.1,
    pisCofinsReduction: 0, icmsIssReduction: 0, isTestingPhase: true,
    label: "Fase de Testes II",
    description: "Continuidade com offset integral. Última janela para adaptar sistemas sem custo adicional.",
  },
  {
    year: 2028, phase: "Transição", cbsRate: 8.8, ibsRate: 5.0,
    pisCofinsReduction: 100, icmsIssReduction: 10, isTestingPhase: false,
    label: "CBS Plena + IBS 5%",
    description: "PIS/COFINS extintos. CBS em vigor plena. IBS começa em 5% com reduções iniciais de ICMS/ISS.",
  },
  {
    year: 2030, phase: "Transição", cbsRate: 8.8, ibsRate: 20.0,
    pisCofinsReduction: 100, icmsIssReduction: 40, isTestingPhase: false,
    label: "IBS 20% · Ponto crítico",
    description: "Impacto significativo em cadeias intermediárias. Oportunidades de crédito aumentam.",
  },
  {
    year: 2033, phase: "Pleno", cbsRate: 8.8, ibsRate: 26.5,
    pisCofinsReduction: 100, icmsIssReduction: 100, isTestingPhase: false,
    label: "Reforma Plena",
    description: "Sistema dual IVA totalmente vigente. ICMS, ISS, PIS e COFINS completamente extintos.",
  },
];

const currentYear = 2026;

function getPhaseStatus(year: number): "past" | "current" | "future" {
  if (year < currentYear) return "past";
  if (year === currentYear) return "current";
  return "future";
}

export function ReformTimeline() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Cronograma da Reforma Tributária</CardTitle>
        <CardDescription>
          Fases de transição de 2026 a 2033 - LC 214/2025
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="relative">
          {/* Vertical line */}
          <div
            className="absolute left-5 top-0 bottom-0 w-px"
            style={{ background: "rgba(255,255,255,0.08)" }}
            aria-hidden="true"
          />

          <ol className="flex flex-col gap-6" aria-label="Cronograma da Reforma Tributária">
            {timelineData.map((phase, index) => {
              const status = getPhaseStatus(phase.year);
              const isLast = index === timelineData.length - 1;

              return (
                <li key={phase.year} className="flex gap-4">
                  {/* Timeline dot */}
                  <div className="relative z-10 flex shrink-0 items-start pt-0.5">
                    <div
                      className={cn(
                        "flex h-10 w-10 items-center justify-center rounded-full border-2",
                        status === "current" &&
                          "border-white text-white",
                        status === "future" && !isLast &&
                          "border-white/10 text-gray-500",
                        status === "future" && isLast &&
                          "border-gray-400/40 text-gray-400",
                        status === "past" &&
                          "border-white/8 text-gray-600"
                      )}
                      style={
                        status === "current"
                          ? { background: "rgba(255,255,255,0.12)" }
                          : isLast
                          ? { background: "rgba(200,200,200,0.10)" }
                          : { background: "rgba(255,255,255,0.04)" }
                      }
                      aria-hidden="true"
                    >
                      {status === "current" ? (
                        <Clock className="h-4 w-4" />
                      ) : isLast ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : phase.isTestingPhase ? (
                        <AlertCircle className="h-4 w-4" />
                      ) : (
                        <span className="text-xs font-bold">{phase.year.toString().slice(2)}</span>
                      )}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0 pb-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={cn(
                          "text-sm font-semibold",
                          status === "current" ? "text-white" : "text-gray-200"
                        )}
                      >
                        {phase.year}
                      </span>
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[11px] font-medium",
                          phase.isTestingPhase
                            ? "text-amber-300"
                            : isLast
                            ? "text-gray-300"
                            : status === "current"
                            ? "text-white"
                            : "text-gray-500"
                        )}
                      style={{
                        background: phase.isTestingPhase
                          ? "rgba(245,158,11,0.12)"
                          : isLast
                          ? "rgba(200,200,200,0.12)"
                          : status === "current"
                          ? "rgba(255,255,255,0.12)"
                          : "rgba(255,255,255,0.06)",
                      }}
                      >
                        {phase.label}
                      </span>
                    </div>

                    <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                      {phase.description}
                    </p>

                    {/* Rate badges */}
                    <div className="mt-2 flex flex-wrap gap-2">
                      <span className="rounded-md px-2 py-0.5 text-[11px] font-medium text-gray-300" style={{ background: "rgba(176,176,176,0.15)" }}>
                        CBS {phase.cbsRate}%
                      </span>
                      <span className="rounded-md px-2 py-0.5 text-[11px] font-medium text-gray-400" style={{ background: "rgba(255,255,255,0.06)" }}>
                        IBS {phase.ibsRate}%
                      </span>
                      {!phase.isTestingPhase && (
                        <span className="rounded-md px-2 py-0.5 text-[11px] font-medium text-red-400" style={{ background: "rgba(239,68,68,0.12)" }}>
                          ICMS/ISS -{phase.icmsIssReduction}%
                        </span>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </CardContent>
    </Card>
  );
}
