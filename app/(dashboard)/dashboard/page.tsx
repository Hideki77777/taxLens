"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import {
  DollarSign,
  Percent,
  RefreshCw,
  Calculator,
  ArrowRight,
  AlertTriangle,
  TrendingDown,
  Clock,
} from "lucide-react";
import { Header } from "@/components/shared/header";
import { DashboardGuard } from "@/components/dashboard/dashboard-guard";
import { SimulationSelector } from "@/components/dashboard/simulation-selector";
import { KPICard } from "@/components/dashboard/kpi-card";
import { ReformTimeline } from "@/components/dashboard/reform-timeline";
import { TaxTrendChart } from "@/components/dashboard/tax-chart";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate, formatPercentage } from "@/lib/utils";
import type { KPIMetric, SimulationSummary } from "@/lib/types";
import { useSimulationStore } from "@/lib/simulation-store";

export default function DashboardPage() {
  const { activeSimulation, simulations, setActive } = useSimulationStore();

  // Derive KPIs from active simulation
  const kpis = activeSimulation
    ? [
        {
          metric: {
            label: "Carga Tributária Reforma",
            value: activeSimulation.result.reformaTotal,
            formatted: formatCurrency(activeSimulation.result.reformaTotal),
            variation: parseFloat(
              (
                ((activeSimulation.result.reformaTotal - activeSimulation.result.atualTotal) /
                  activeSimulation.result.atualTotal) *
                100
              ).toFixed(1)
            ),
            variationLabel: "vs. sistema atual",
            trend: activeSimulation.result.reformaTotal > activeSimulation.result.atualTotal ? "up" : "down",
            isPositiveWhenUp: false,
          } as KPIMetric,
          format: "currency" as const,
          colorScheme: "amber" as const,
          icon: <DollarSign className="h-5 w-5" />,
        },
        {
          metric: {
            label: "Alíquota Efetiva Reforma",
            value: activeSimulation.result.reformaCarga,
            formatted: formatPercentage(activeSimulation.result.reformaCarga),
            variation: parseFloat(
              (activeSimulation.result.reformaCarga - activeSimulation.result.atualCarga).toFixed(1)
            ),
            variationLabel: "vs. sistema atual",
            trend:
              activeSimulation.result.reformaCarga < activeSimulation.result.atualCarga ? "down" : "up",
            isPositiveWhenUp: false,
          } as KPIMetric,
          format: "percentage" as const,
          colorScheme: "blue" as const,
          icon: <Percent className="h-5 w-5" />,
        },
        {
          metric: {
            label: "Economia Estimada",
            value: Math.abs(activeSimulation.result.economia),
            formatted: formatCurrency(Math.abs(activeSimulation.result.economia)),
            variation: parseFloat(
              ((Math.abs(activeSimulation.result.economia) / activeSimulation.result.atualTotal) * 100).toFixed(1)
            ),
            variationLabel: "do total tributável",
            trend: activeSimulation.result.economia >= 0 ? "down" : "up",
            isPositiveWhenUp: true,
          } as KPIMetric,
          format: "currency" as const,
          colorScheme: "emerald" as const,
          icon: <RefreshCw className="h-5 w-5" />,
        },
      ]
    : [];

  // Derive recent simulations from store
  const recentSimulations: SimulationSummary[] = simulations.map((s) => ({
    id: s.id,
    createdAt: s.createdAt,
    ncm: s.inputs.produtos[0] ?? "-",
    description: s.inputs.nomeFantasia,
    baseValue: s.result.faturamentoTotal,
    totalTax: s.result.reformaTotal,
    effectiveRate: s.result.reformaCarga,
    state: s.inputs.estado,
    hasCriticalInsight: s.result.reformaCarga > 25,
  }));
  return (
    <div className="flex flex-col">
      <Header
        title="Painel Executivo"
        subtitle="Reforma Tributária · CBS/IBS · Fase de Testes 2026"
        actions={
          <Link href="/simulacao">
            <Button variant="default" size="default" className="gap-2">
              <Calculator className="h-4 w-4" /> Nova Simulação
            </Button>
          </Link>
        }
      />

      <DashboardGuard>
      <div className="flex flex-col gap-6 p-6">
        {/* Simulation Selector */}
        {simulations.length > 0 && (
          <div className="border-b border-white/8 pb-4">
            <SimulationSelector />
          </div>
        )}

        {/* Reform phase alert - marketing: urgency trigger */}
        <div className="flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/8 px-4 py-3.5">
          <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-amber-300">
              Fase de Testes CBS/IBS iniciada em 2026
            </p>
            <p className="text-xs text-amber-400/80 mt-0.5">
              2028 marca a entrada em vigor plena da CBS. Você tem{" "}
              <strong>menos de 2 anos</strong> para adaptar precificação e sistemas. Simule agora.
            </p>
          </div>
          <Button variant="secondary" size="sm" className="shrink-0">
            <Link href="/simulacao">Simular</Link>
          </Button>
        </div>

        {/* KPI Grid */}
        <section aria-labelledby="kpi-heading">
          <h2 id="kpi-heading" className="sr-only">Indicadores-chave de performance tributária</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3" data-tutorial-id="dashboard-kpi-grid">
            {kpis.map(({ metric, format, colorScheme, icon }) => (
              <KPICard
                key={metric.label}
                metric={metric}
                format={format}
                colorScheme={colorScheme}
                icon={icon}
              />
            ))}
          </div>
        </section>

        {/* Charts + Timeline */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
          <div className="xl:col-span-3">
            <TaxTrendChart data={activeSimulation?.result.transicao} />
          </div>
          <div className="xl:col-span-2">
            <ReformTimeline />
          </div>
        </div>

        {/* Recent Simulations Table */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Simulações Recentes</CardTitle>
                <CardDescription>
                  Histórico das últimas análises tributárias realizadas
                </CardDescription>
              </div>
              <Button variant="ghost" size="sm" className="gap-1.5">
                Ver todas <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="overflow-x-auto -mx-6 px-6">
              <table className="w-full text-sm" aria-label="Simulações tributárias recentes">
                <thead>
                  <tr className="border-b border-white/8">
                    <th scope="col" className="pb-3 text-left text-xs font-medium text-slate-500">
                      NCM / Produto
                    </th>
                    <th scope="col" className="pb-3 text-right text-xs font-medium text-slate-500">
                      Base de cálculo
                    </th>
                    <th scope="col" className="pb-3 text-right text-xs font-medium text-slate-500">
                      Tributos apurados
                    </th>
                    <th scope="col" className="pb-3 text-right text-xs font-medium text-slate-500">
                      Alíquota efetiva
                    </th>
                    <th scope="col" className="pb-3 text-left text-xs font-medium text-slate-500 pl-4">
                      Status
                    </th>
                    <th scope="col" className="pb-3 text-right text-xs font-medium text-slate-500">
                      Data
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {recentSimulations.map((sim) => (
                    <tr
                      key={sim.id}
                      onClick={() => setActive(sim.id)}
                      className="group hover:bg-white/4 transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 pr-4">
                        <div>
                          <p className="font-medium text-slate-200 font-mono text-xs">
                            {sim.ncm}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5 truncate max-w-[200px]">
                            {sim.description}
                          </p>
                        </div>
                      </td>
                      <td className="py-3.5 text-right tabular-nums text-slate-400">
                        {formatCurrency(sim.baseValue)}
                      </td>
                      <td className="py-3.5 text-right tabular-nums font-medium text-slate-200">
                        {formatCurrency(sim.totalTax)}
                      </td>
                      <td className="py-3.5 text-right tabular-nums">
                        <span
                          className={
                            sim.effectiveRate > 26
                              ? "text-amber-600 font-semibold"
                              : "text-slate-700"
                          }
                        >
                          {formatPercentage(sim.effectiveRate)}
                        </span>
                      </td>
                      <td className="py-3.5 pl-4">
                        {sim.hasCriticalInsight ? (
                          <Badge variant="outline">
                            <AlertTriangle className="h-3 w-3 mr-0.5" aria-hidden="true" />
                            Alerta
                          </Badge>
                        ) : (
                          <Badge variant="outline">OK</Badge>
                        )}
                      </td>
                      <td className="py-3.5 text-right text-xs text-slate-400">
                        {formatDate(sim.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Quick insight row */}
            <div className="mt-4 flex items-center gap-2 rounded-lg border px-4 py-3" style={{ background: "rgba(46,204,113,0.06)", borderColor: "rgba(46,204,113,0.2)" }}>
              <TrendingDown className="h-4 w-4 shrink-0" style={{ color: "#2ecc71" }} aria-hidden="true" />
              <p className="text-xs" style={{ color: "rgba(46,204,113,0.9)" }}>
                <strong>Oportunidade detectada:</strong> A simulação NCM 7318.15.00 possui{" "}
                <strong>R$&nbsp;4.200 em créditos não aproveitados</strong> de IBS estadual. Revise a apuração.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
      </DashboardGuard>
    </div>
  );
}
