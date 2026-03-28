"use client";

import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  AlertTriangle,
  CheckCircle,
  Info,
  AlertCircle,
  TrendingDown,
  TrendingUp,
  Download,
  FileText,
  Code,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn, formatCurrency, formatPercentage, getInsightStyles, getImpactLabel } from "@/lib/utils";
import type { TaxCalculationResult, InsightType } from "@/lib/types";

interface TaxBreakdownProps {
  result: TaxCalculationResult;
}

const PIE_COLORS = ["#1d4ed8", "#0284c7", "#059669", "#f59e0b"];

const INSIGHT_ICONS: Record<InsightType, React.ElementType> = {
  critical: AlertCircle,
  warning: AlertTriangle,
  opportunity: CheckCircle,
  info: Info,
};

const PieTooltip = ({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; payload: { fill: string } }>;
}) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-card-lg text-xs">
      <p className="font-semibold text-slate-800">{payload[0].name}</p>
      <p className="font-bold text-slate-900 tabular-nums mt-0.5">
        {formatCurrency(payload[0].value)}
      </p>
    </div>
  );
};

export function TaxBreakdownResult({ result }: TaxBreakdownProps) {
  const { breakdown, comparison, insights, input } = result;

  const pieData = [
    { name: "CBS (federal)", value: breakdown.cbs, color: PIE_COLORS[0] },
    { name: "IBS Estadual", value: breakdown.ibsState, color: PIE_COLORS[1] },
    { name: "IBS Municipal", value: breakdown.ibsMunicipal, color: PIE_COLORS[2] },
    ...(breakdown.selectiveImposto > 0
      ? [{ name: "Imposto Seletivo", value: breakdown.selectiveImposto, color: PIE_COLORS[3] }]
      : []),
  ].filter((d) => d.value > 0);

  const comparisonData = [
    {
      name: "Sistema Atual",
      "PIS/COFINS": comparison.currentSystem.pis + comparison.currentSystem.cofins,
      "ICMS/ISS": comparison.currentSystem.icms + comparison.currentSystem.iss,
    },
    {
      name: "Nova Reforma",
      CBS: breakdown.cbs,
      IBS: breakdown.ibsState + breakdown.ibsMunicipal,
      ...(breakdown.selectiveImposto > 0 ? { "Imp. Seletivo": breakdown.selectiveImposto } : {}),
    },
  ];

  function handleExport(format: "pdf" | "xml" | "json") {
    if (format === "json") {
      const blob = new Blob([JSON.stringify(result, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `taxlens-${result.id}.json`;
      a.click();
      URL.revokeObjectURL(url);
    }
    // PDF/XML: In production, call /api/export endpoint
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Summary header */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-card">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <Badge variant="default" className="mb-2">
              Simulação #{result.id.slice(0, 8).toUpperCase()}
            </Badge>
            <h2 className="text-xl font-bold text-slate-900">{input.description}</h2>
            <p className="mt-1 text-sm text-slate-500">
              NCM: <span className="font-mono font-medium">{input.ncm}</span>
              {" · "}
              {input.state}
              {" · "}
              Ano de referência: {input.year}
            </p>
          </div>

          {/* Export buttons */}
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" className="gap-1.5" onClick={() => handleExport("pdf")}>
              <FileText className="h-3.5 w-3.5" /> PDF
            </Button>
            <Button variant="secondary" size="sm" className="gap-1.5" onClick={() => handleExport("xml")}>
              <Download className="h-3.5 w-3.5" /> XML
            </Button>
            <Button variant="secondary" size="sm" className="gap-1.5" onClick={() => handleExport("json")}>
              <Code className="h-3.5 w-3.5" /> JSON
            </Button>
          </div>
        </div>

        {/* Quick metrics row */}
        <div className="mt-5 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-4">
          {[
            { label: "Base de cálculo", value: formatCurrency(input.baseValue ?? 0), muted: false },
            { label: "Tributo total apurado", value: formatCurrency(breakdown.totalTax), muted: false },
            { label: "Alíquota efetiva", value: formatPercentage(breakdown.effectiveRate), muted: false },
            {
              label: "Tributo líquido (pós-créditos)",
              value: formatCurrency(breakdown.netTax),
              muted: true,
            },
          ].map(({ label, value, muted }) => (
            <div key={label}>
              <p className="text-xs text-slate-500">{label}</p>
              <p
                className={cn(
                  "mt-1 text-lg font-bold tabular-nums tracking-tight",
                  muted ? "text-emerald-700" : "text-slate-900"
                )}
              >
                {value}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Insight Engine - business alerts */}
      {insights.length > 0 && (
        <section aria-labelledby="insights-heading">
          <h3 id="insights-heading" className="mb-3 text-sm font-semibold text-slate-700 uppercase tracking-wide">
            Insight Engine - Alertas de Negócio
          </h3>
          <div className="flex flex-col gap-3">
            {insights.map((insight) => {
              const styles = getInsightStyles(insight.type);
              const Icon = INSIGHT_ICONS[insight.type];
              return (
                <div
                  key={insight.id}
                  className={cn(
                    "flex gap-3 rounded-xl border px-4 py-4",
                    styles.bg,
                    styles.border
                  )}
                  role="alert"
                >
                  <Icon className={cn("mt-0.5 h-4 w-4 shrink-0", styles.icon)} aria-hidden="true" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className={cn("text-sm font-semibold", styles.icon)}>{insight.title}</p>
                      <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-medium", styles.badge)}>
                        {getImpactLabel(insight.impact)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-700 leading-relaxed">
                      {insight.description}
                    </p>
                    {insight.actionLabel && (
                      <button className={cn("mt-2 text-xs font-semibold hover:underline", styles.icon)}>
                        {insight.actionLabel} →
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Charts grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Donut chart - composition */}
        <Card>
          <CardHeader>
            <CardTitle>Composição dos Tributos</CardTitle>
            <CardDescription>Distribuição CBS, IBS e Imposto Seletivo</CardDescription>
          </CardHeader>
          <CardContent>
            <div
              role="img"
              aria-label={`Gráfico de rosca mostrando composição: CBS ${formatPercentage(breakdown.cbsRate)}, IBS Estadual ${formatPercentage(breakdown.ibsStateRate)}, IBS Municipal ${formatPercentage(breakdown.ibsMunicipalRate)}`}
            >
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry, i) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<PieTooltip />} />
                  <Legend
                    iconType="circle"
                    iconSize={8}
                    wrapperStyle={{ fontSize: 11, paddingTop: 8 }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Detailed breakdown list */}
            <div className="mt-2 flex flex-col gap-2">
              {[
                { label: "CBS (federal)", value: breakdown.cbs, rate: breakdown.cbsRate, color: "bg-blue-600" },
                { label: "IBS Estadual", value: breakdown.ibsState, rate: breakdown.ibsStateRate, color: "bg-sky-500" },
                { label: "IBS Municipal", value: breakdown.ibsMunicipal, rate: breakdown.ibsMunicipalRate, color: "bg-emerald-600" },
                ...(breakdown.selectiveImposto > 0
                  ? [{ label: "Imposto Seletivo", value: breakdown.selectiveImposto, rate: breakdown.selectiveRate, color: "bg-amber-500" }]
                  : []),
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className={cn("h-2 w-2 rounded-full", item.color)} aria-hidden="true" />
                    <span className="text-slate-600">{item.label}</span>
                  </div>
                  <div className="flex items-center gap-3 tabular-nums">
                    <span className="text-slate-400">{formatPercentage(item.rate)}</span>
                    <span className="font-semibold text-slate-900 w-24 text-right">
                      {formatCurrency(item.value)}
                    </span>
                  </div>
                </div>
              ))}
              <div className="flex items-center justify-between border-t border-slate-100 pt-2 text-xs font-bold">
                <span className="text-slate-700">Total apurado</span>
                <span className="text-slate-900 tabular-nums">{formatCurrency(breakdown.totalTax)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Bar chart - comparison */}
        <Card>
          <CardHeader>
            <CardTitle>Sistema Atual vs. Reforma</CardTitle>
            <CardDescription>
              Variação:{" "}
              <span
                className={cn(
                  "font-semibold",
                  comparison.isReduction ? "text-emerald-600" : "text-red-600"
                )}
              >
                {comparison.isReduction ? (
                  <TrendingDown className="inline h-3.5 w-3.5 mr-0.5" aria-hidden="true" />
                ) : (
                  <TrendingUp className="inline h-3.5 w-3.5 mr-0.5" aria-hidden="true" />
                )}
                {comparison.isReduction ? "" : "+"}
                {comparison.deltaPercentage.toFixed(1)}%
              </span>
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div
              role="img"
              aria-label={`Gráfico de barras comparando sistema atual (${formatCurrency(comparison.currentSystem.total)}) com nova reforma (${formatCurrency(comparison.newSystem.total)})`}
            >
              <ResponsiveContainer width="100%" height={240}>
                <BarChart
                  data={comparisonData}
                  margin={{ top: 4, right: 4, left: -16, bottom: 0 }}
                  barSize={40}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: "#94a3b8" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 10, fill: "#94a3b8" }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) =>
                      new Intl.NumberFormat("pt-BR", {
                        notation: "compact",
                        style: "currency",
                        currency: "BRL",
                        maximumFractionDigits: 0,
                      }).format(v)
                    }
                  />
                  <Tooltip
                    formatter={(value: number, name: string) => [formatCurrency(value), name]}
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #e2e8f0",
                      fontSize: "12px",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11, paddingTop: 12 }} iconType="circle" iconSize={8} />
                  <Bar dataKey="PIS/COFINS" fill="#64748b" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="ICMS/ISS" fill="#94a3b8" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="CBS" fill="#1d4ed8" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="IBS" fill="#0284c7" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Imp. Seletivo" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Credits breakdown */}
      <Card className="border-emerald-100 bg-emerald-50/30">
        <CardHeader>
          <CardTitle className="text-emerald-800">Análise de Créditos Recuperáveis</CardTitle>
          <CardDescription>
            Não-cumulatividade CBS/IBS - valores estimados para aproveitamento
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { label: "Créditos de insumos", value: breakdown.credits.inputCredits, color: "text-emerald-700" },
              { label: "Créditos de pessoal", value: breakdown.credits.employeeCredits, color: "text-emerald-700" },
              { label: "Total recuperável", value: breakdown.credits.recoverable, color: "text-emerald-800 font-bold" },
              { label: "Tributo líquido final", value: breakdown.netTax, color: "text-slate-900 font-bold" },
            ].map(({ label, value, color }) => (
              <div key={label} className="rounded-lg bg-white border border-emerald-100 p-3">
                <p className="text-xs text-slate-500">{label}</p>
                <p className={cn("mt-1 text-base tabular-nums", color)}>
                  {formatCurrency(value)}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-slate-500">
            * Estimativas baseadas em regime não-cumulativo padrão. Valores finais dependem da apuração contábil específica da empresa.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
