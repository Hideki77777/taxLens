"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Check,
  X,
  Zap,
  Star,
  Shield,
  Building2,
  ArrowRight,
  Sparkles,
  Lock,
  Unlock,
  ChevronRight,
  BarChart3,
  FileText,
  Users,
  Headphones,
  Globe,
  Code2,
  TrendingUp,
  Calculator,
  Download,
  History,
  Bell,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

// ─── Types ────────────────────────────────────
type PlanId = "free" | "starter" | "pro" | "enterprise";
type Billing = "monthly" | "annual";

interface Plan {
  id: PlanId;
  name: string;
  tagline: string;
  price: { monthly: number; annual: number };
  color: string;
  glowColor: string;
  borderGradient: string;
  icon: React.ElementType;
  badge?: string;
  features: string[];
  limits: {
    simulations: string;
    history: string;
    users: string;
    pdf: string;
    support: string;
  };
  cta: string;
  popular?: boolean;
}

// ─── Plans Data ───────────────────────────────
const PLANS: Plan[] = [
  {
    id: "free",
    name: "Grátis",
    tagline: "Para explorar a reforma tributária",
    price: { monthly: 0, annual: 0 },
    color: "text-slate-300",
    glowColor: "rgba(100,116,139,0.15)",
    borderGradient: "from-slate-700/50 via-slate-600/30 to-slate-700/50",
    icon: Zap,
    features: [
      "1 simulação por mês",
      "Resultado básico",
      "Comparativo Reforma vs Atual",
      "Tabela de transição 2026–2033",
    ],
    limits: {
      simulations: "1 / mês",
      history: "Sem histórico",
      users: "1 usuário",
      pdf: "Não incluso",
      support: "Central de ajuda",
    },
    cta: "Plano atual",
  },
  {
    id: "starter",
    name: "Starter",
    tagline: "Para pequenos e-commerces",
    price: { monthly: 79, annual: 63 },
    color: "text-blue-400",
    glowColor: "rgba(59,130,246,0.15)",
    borderGradient: "from-blue-500/40 via-blue-400/20 to-blue-500/40",
    icon: TrendingUp,
    features: [
      "10 simulações por mês",
      "Histórico dos últimos 30 dias",
      "Download PDF básico",
      "Comparativo por produto",
      "Suporte por e-mail",
      "2 usuários na conta",
    ],
    limits: {
      simulations: "10 / mês",
      history: "30 dias",
      users: "2 usuários",
      pdf: "PDF básico",
      support: "E-mail (48h)",
    },
    cta: "Assinar Starter",
  },
  {
    id: "pro",
    name: "Profissional",
    tagline: "Para e-commerces em crescimento",
    price: { monthly: 199, annual: 159 },
    color: "text-white",
    glowColor: "rgba(139,92,246,0.25)",
    borderGradient: "from-violet-500/60 via-purple-400/40 to-indigo-500/60",
    icon: Star,
    badge: "Mais popular",
    popular: true,
    features: [
      "Simulações ilimitadas",
      "Histórico completo",
      "PDF premium com logo",
      "Dashboard executivo completo",
      "Análise por categoria de produto",
      "Comparativo de cenários múltiplos",
      "Suporte prioritário (chat)",
      "3 usuários na conta",
      "Alertas de mudanças na legislação",
      "Exportação CSV e Excel",
    ],
    limits: {
      simulations: "Ilimitadas",
      history: "Completo",
      users: "3 usuários",
      pdf: "PDF premium + logo",
      support: "Chat prioritário",
    },
    cta: "Assinar Profissional",
  },
  {
    id: "enterprise",
    name: "Enterprise",
    tagline: "Para grandes operações e consultorias",
    price: { monthly: 599, annual: 479 },
    color: "text-amber-300",
    glowColor: "rgba(245,158,11,0.15)",
    borderGradient: "from-amber-500/40 via-yellow-400/20 to-amber-500/40",
    icon: Building2,
    features: [
      "Tudo do Profissional",
      "Usuários ilimitados",
      "API de integração",
      "White-label (sua marca)",
      "Consultoria tributária mensal",
      "SLA garantido 99,9%",
      "Gerente de conta dedicado",
      "Treinamento para equipe",
      "Relatórios personalizados",
    ],
    limits: {
      simulations: "Ilimitadas",
      history: "Completo",
      users: "Ilimitados",
      pdf: "White-label",
      support: "Gerente dedicado",
    },
    cta: "Falar com vendas",
  },
];

const FEATURE_COMPARISON = [
  { label: "Simulações", icon: Calculator, values: ["1/mês", "10/mês", "Ilimitadas", "Ilimitadas"] },
  { label: "Histórico", icon: History, values: [false, "30 dias", "Completo", "Completo"] },
  { label: "Download PDF", icon: FileText, values: [false, "Básico", "Premium + Logo", "White-label"] },
  { label: "Dashboard executivo", icon: BarChart3, values: [false, false, true, true] },
  { label: "Múltiplos cenários", icon: TrendingUp, values: [false, false, true, true] },
  { label: "Exportação CSV/Excel", icon: Download, values: [false, false, true, true] },
  { label: "Alertas de legislação", icon: Bell, values: [false, false, true, true] },
  { label: "Usuários", icon: Users, values: ["1", "2", "3", "Ilimitados"] },
  { label: "Suporte", icon: Headphones, values: ["FAQ", "E-mail", "Chat prioritário", "Dedicado"] },
  { label: "API de integração", icon: Code2, values: [false, false, false, true] },
  { label: "White-label", icon: Globe, values: [false, false, false, true] },
  { label: "Consultoria mensal", icon: Shield, values: [false, false, false, true] },
];

// ─── Upgrade Modal ────────────────────────────
function UpgradeModal({
  open,
  onClose,
  currentPlan,
  targetPlan,
  billing,
}: {
  open: boolean;
  onClose: () => void;
  currentPlan: Plan;
  targetPlan: Plan;
  billing: Billing;
}) {
  const [visible, setVisible] = useState(false);
  const [animating, setAnimating] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      setAnimating(true);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setVisible(true));
      });
      document.body.style.overflow = "hidden";
    } else {
      setVisible(false);
      const t = setTimeout(() => {
        setAnimating(false);
        document.body.style.overflow = "";
      }, 400);
      return () => clearTimeout(t);
    }
  }, [open]);

  if (!animating) return null;

  const price = targetPlan.price[billing];
  const savings =
    billing === "annual"
      ? Math.round(((targetPlan.price.monthly - targetPlan.price.annual) * 12))
      : 0;

  // What you gain switching from currentPlan to targetPlan
  const gained = targetPlan.features.filter(
    (f) => !currentPlan.features.includes(f)
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Blur overlay — Apple-style progressive blur */}
      <div
        className="absolute inset-0 transition-all duration-500 ease-out"
        style={{
          backdropFilter: visible ? "blur(20px) saturate(150%)" : "blur(0px) saturate(100%)",
          background: visible ? "rgba(0,0,0,0.65)" : "rgba(0,0,0,0)",
        }}
        onClick={onClose}
      />

      {/* Modal card */}
      <div
        className="relative w-full max-w-lg transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
        style={{
          opacity: visible ? 1 : 0,
          transform: visible ? "scale(1) translateY(0)" : "scale(0.90) translateY(24px)",
        }}
      >
        {/* Gradient border wrapper */}
        <div
          className={cn(
            "absolute inset-0 rounded-2xl opacity-80 bg-gradient-to-br",
            targetPlan.borderGradient
          )}
          style={{ padding: "1px", borderRadius: "16px" }}
        />

        <div
          className="relative rounded-2xl overflow-hidden"
          style={{
            background: "rgba(12,14,22,0.95)",
            border: "1px solid rgba(255,255,255,0.10)",
          }}
        >
          {/* Top glow */}
          <div
            className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-px"
            style={{
              background: `linear-gradient(90deg, transparent, ${targetPlan.glowColor.replace("0.15", "0.8")}, transparent)`,
            }}
          />

          <div className="p-7">
            {/* Close */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-white/8 hover:bg-white/15 transition-colors text-slate-400 hover:text-white cursor-pointer"
              aria-label="Fechar"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Header */}
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-widest">
                Upgrade de plano
              </span>
            </div>
            <h2 className="text-2xl font-bold text-white mb-1">
              Turbine seu e-commerce<br />
              <span className={targetPlan.color}>com o plano {targetPlan.name}.</span>
            </h2>
            <p className="text-sm text-slate-400 mb-6">
              {targetPlan.tagline}
            </p>

            {/* Price */}
            <div
              className="flex items-end gap-3 mb-6 p-4 rounded-xl"
              style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}
            >
              <div>
                <p className="text-xs text-slate-500 mb-1">
                  {billing === "annual" ? "Por mês (cobrado anualmente)" : "Por mês"}
                </p>
                {price === 0 ? (
                  <p className="text-4xl font-bold text-white">Grátis</p>
                ) : (
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-sm text-slate-400">R$</span>
                    <span className="text-4xl font-bold text-white">{price}</span>
                    <span className="text-sm text-slate-400">/mês</span>
                  </div>
                )}
                {savings > 0 && (
                  <p className="text-xs text-emerald-400 mt-1">
                    Economia de R$ {savings}/ano no plano anual
                  </p>
                )}
              </div>
              {targetPlan.popular && (
                <div className="ml-auto">
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-violet-500/20 text-violet-300 border border-violet-500/30">
                    Mais popular
                  </span>
                </div>
              )}
            </div>

            {/* What you gain */}
            {gained.length > 0 && (
              <div className="mb-6">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
                  O que você ganha ao fazer upgrade
                </p>
                <div className="space-y-2">
                  {gained.slice(0, 6).map((f) => (
                    <div key={f} className="flex items-center gap-2.5">
                      <div className="w-4 h-4 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0">
                        <Check className="w-2.5 h-2.5 text-emerald-400" />
                      </div>
                      <span className="text-sm text-slate-300">{f}</span>
                    </div>
                  ))}
                  {gained.length > 6 && (
                    <p className="text-xs text-slate-500 pl-6.5">
                      + {gained.length - 6} funcionalidades adicionais
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Current vs New */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              <div
                className="p-3 rounded-lg"
                style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}
              >
                <p className="text-xs text-slate-600 mb-1">Plano atual</p>
                <p className="text-sm font-semibold text-slate-400">{currentPlan.name}</p>
                <p className="text-xs text-slate-600 mt-1">{currentPlan.limits.simulations} simulações</p>
              </div>
              <div
                className="p-3 rounded-lg relative overflow-hidden"
                style={{
                  background: `linear-gradient(135deg, ${targetPlan.glowColor}, rgba(255,255,255,0.04))`,
                  border: `1px solid ${targetPlan.glowColor.replace("0.15", "0.4")}`,
                }}
              >
                <p className="text-xs text-slate-400 mb-1">Novo plano</p>
                <p className={cn("text-sm font-semibold", targetPlan.color)}>{targetPlan.name}</p>
                <p className="text-xs text-slate-400 mt-1">{targetPlan.limits.simulations} simulações</p>
              </div>
            </div>

            {/* CTA */}
            <button
              className="w-full py-3.5 rounded-xl font-semibold text-sm transition-all duration-200 cursor-pointer relative overflow-hidden group"
              style={{
                background: targetPlan.popular
                  ? "linear-gradient(135deg, #7c3aed, #6d28d9, #4f46e5)"
                  : "rgba(255,255,255,0.10)",
                color: "white",
                border: targetPlan.popular ? "none" : "1px solid rgba(255,255,255,0.15)",
              }}
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                {targetPlan.id === "enterprise" ? (
                  <>Falar com nossa equipe <ArrowRight className="w-4 h-4" /></>
                ) : (
                  <>{targetPlan.cta} <ArrowRight className="w-4 h-4" /></>
                )}
              </span>
              {targetPlan.popular && (
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{ background: "linear-gradient(135deg, #6d28d9, #5b21b6, #4338ca)" }}
                />
              )}
            </button>

            <p className="text-center text-xs text-slate-600 mt-3">
              Cancele a qualquer momento · Sem multa · 14 dias de garantia
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Paywall Overlay ──────────────────────────
function PaywallOverlay({ featureName, onUpgrade }: { featureName: string; onUpgrade: () => void }) {
  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center rounded-xl overflow-hidden">
      <div className="absolute inset-0" style={{ backdropFilter: "blur(6px)", background: "rgba(0,0,0,0.6)" }} />
      <div className="relative text-center p-6 max-w-xs">
        <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center mx-auto mb-3 backdrop-blur-sm">
          <Lock className="w-5 h-5 text-white" />
        </div>
        <p className="text-white font-semibold text-sm mb-1">{featureName} bloqueado</p>
        <p className="text-slate-400 text-xs mb-4">Faça upgrade para acessar esta funcionalidade</p>
        <button
          onClick={onUpgrade}
          className="px-4 py-2 rounded-lg bg-white text-black text-xs font-semibold hover:bg-slate-100 transition-colors cursor-pointer"
        >
          Ver planos
        </button>
      </div>
    </div>
  );
}

// ─── Plan Card ────────────────────────────────
function PlanCard({
  plan,
  billing,
  isCurrentPlan,
  onUpgrade,
}: {
  plan: Plan;
  billing: Billing;
  isCurrentPlan: boolean;
  onUpgrade: (plan: Plan) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const price = plan.price[billing];

  return (
    <div
      className={cn(
        "relative flex flex-col rounded-2xl transition-all duration-300 cursor-default",
        plan.popular ? "scale-[1.02] z-10" : "hover:scale-[1.01]"
      )}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Gradient border */}
      <div
        className={cn(
          "absolute inset-0 rounded-2xl bg-gradient-to-br transition-opacity duration-300",
          plan.borderGradient,
          hovered || plan.popular ? "opacity-100" : "opacity-40"
        )}
        style={{ padding: "1px" }}
      />

      {/* Glow effect */}
      {(plan.popular || hovered) && (
        <div
          className="absolute inset-0 rounded-2xl transition-opacity duration-500 pointer-events-none"
          style={{
            background: `radial-gradient(ellipse at 50% 0%, ${plan.glowColor}, transparent 70%)`,
            filter: "blur(1px)",
          }}
        />
      )}

      <div
        className="relative flex flex-col h-full rounded-2xl p-6"
        style={{
          background: plan.popular
            ? "linear-gradient(160deg, rgba(109,40,217,0.15), rgba(12,14,22,0.98))"
            : "rgba(12,14,22,0.95)",
          border: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        {/* Popular badge */}
        {plan.badge && (
          <div className="absolute -top-3 left-1/2 -translate-x-1/2">
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-500/30">
              {plan.badge}
            </span>
          </div>
        )}

        {/* Header */}
        <div className="mb-5">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center mb-3"
            style={{ background: plan.glowColor, border: "1px solid rgba(255,255,255,0.08)" }}
          >
            <plan.icon className={cn("w-4.5 h-4.5", plan.color)} style={{ width: "18px", height: "18px" }} />
          </div>
          <h3 className={cn("text-lg font-bold mb-0.5", plan.color)}>{plan.name}</h3>
          <p className="text-xs text-slate-500 leading-relaxed">{plan.tagline}</p>
        </div>

        {/* Price */}
        <div className="mb-5">
          {price === 0 ? (
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-bold text-white">Grátis</span>
            </div>
          ) : (
            <div className="flex items-baseline gap-1">
              <span className="text-sm text-slate-500">R$</span>
              <span className="text-3xl font-bold text-white">{price}</span>
              <span className="text-sm text-slate-500">/mês</span>
            </div>
          )}
          {billing === "annual" && price > 0 && (
            <p className="text-xs text-emerald-400 mt-0.5">
              Economia de R$ {(plan.price.monthly - plan.price.annual) * 12}/ano
            </p>
          )}
          {billing === "monthly" && price > 0 && (
            <p className="text-xs text-slate-600 mt-0.5">
              ou R$ {plan.price.annual}/mês no anual
            </p>
          )}
        </div>

        {/* Features */}
        <ul className="space-y-2 mb-6 flex-1">
          {plan.features.map((f) => (
            <li key={f} className="flex items-start gap-2.5">
              <div
                className="w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                style={{ background: plan.glowColor.replace("0.15", "0.25") }}
              >
                <Check className={cn("w-2.5 h-2.5", plan.color)} style={{ width: "10px", height: "10px" }} />
              </div>
              <span className="text-xs text-slate-400 leading-relaxed">{f}</span>
            </li>
          ))}
        </ul>

        {/* CTA */}
        {isCurrentPlan ? (
          <div
            className="w-full py-2.5 rounded-xl text-center text-sm font-medium text-slate-500"
            style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}
          >
            <span className="flex items-center justify-center gap-2">
              <Unlock className="w-3.5 h-3.5" /> Plano atual
            </span>
          </div>
        ) : (
          <button
            onClick={() => onUpgrade(plan)}
            className={cn(
              "w-full py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer flex items-center justify-center gap-2 group",
              plan.popular
                ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:from-violet-500 hover:to-indigo-500 shadow-lg shadow-violet-500/20"
                : "text-white hover:bg-white/10"
            )}
            style={
              !plan.popular
                ? { background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)" }
                : {}
            }
          >
            {plan.cta}
            <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Animated Background Orbs ─────────────────
function BackgroundOrbs() {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none">
      {/* Orb 1 — violet */}
      <div
        className="absolute rounded-full opacity-20"
        style={{
          width: "600px",
          height: "600px",
          top: "-200px",
          left: "-100px",
          background: "radial-gradient(circle, rgba(139,92,246,0.6) 0%, transparent 70%)",
          animation: "orbFloat1 18s ease-in-out infinite",
          filter: "blur(60px)",
        }}
      />
      {/* Orb 2 — blue */}
      <div
        className="absolute rounded-full opacity-15"
        style={{
          width: "500px",
          height: "500px",
          top: "30%",
          right: "-150px",
          background: "radial-gradient(circle, rgba(59,130,246,0.7) 0%, transparent 70%)",
          animation: "orbFloat2 22s ease-in-out infinite",
          filter: "blur(70px)",
        }}
      />
      {/* Orb 3 — indigo */}
      <div
        className="absolute rounded-full opacity-10"
        style={{
          width: "700px",
          height: "700px",
          bottom: "-200px",
          left: "30%",
          background: "radial-gradient(circle, rgba(99,102,241,0.5) 0%, transparent 70%)",
          animation: "orbFloat3 25s ease-in-out infinite",
          filter: "blur(80px)",
        }}
      />
      {/* Orb 4 — amber (subtle) */}
      <div
        className="absolute rounded-full opacity-8"
        style={{
          width: "400px",
          height: "400px",
          top: "60%",
          left: "10%",
          background: "radial-gradient(circle, rgba(245,158,11,0.4) 0%, transparent 70%)",
          animation: "orbFloat4 20s ease-in-out infinite",
          filter: "blur(60px)",
        }}
      />

      <style>{`
        @keyframes orbFloat1 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(80px, 60px) scale(1.05); }
          66% { transform: translate(-40px, 100px) scale(0.95); }
        }
        @keyframes orbFloat2 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          40% { transform: translate(-100px, -80px) scale(1.08); }
          70% { transform: translate(-60px, 40px) scale(0.96); }
        }
        @keyframes orbFloat3 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          30% { transform: translate(60px, -50px) scale(1.04); }
          60% { transform: translate(-80px, -30px) scale(0.98); }
        }
        @keyframes orbFloat4 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(120px, -60px) scale(1.1); }
        }
      `}</style>
    </div>
  );
}

// ─── Comparison Table ─────────────────────────
function ComparisonTable({ onUpgrade, plans }: { onUpgrade: (plan: Plan) => void; plans: Plan[] }) {
  return (
    <div
      className="rounded-2xl overflow-hidden"
      style={{ border: "1px solid rgba(255,255,255,0.07)", background: "rgba(12,14,22,0.8)" }}
    >
      {/* Header */}
      <div className="grid grid-cols-5 border-b" style={{ borderColor: "rgba(255,255,255,0.07)" }}>
        <div className="p-4 col-span-1">
          <p className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Funcionalidades</p>
        </div>
        {plans.map((plan) => (
          <div key={plan.id} className="p-4 text-center">
            <p className={cn("text-sm font-bold", plan.color)}>{plan.name}</p>
            <p className="text-xs text-slate-600 mt-0.5">
              {plan.price.monthly === 0 ? "Grátis" : `R$ ${plan.price.monthly}/mês`}
            </p>
          </div>
        ))}
      </div>

      {/* Rows */}
      {FEATURE_COMPARISON.map((row, i) => (
        <div
          key={row.label}
          className="grid grid-cols-5 border-b last:border-0 hover:bg-white/2 transition-colors"
          style={{ borderColor: "rgba(255,255,255,0.04)" }}
        >
          <div className="p-3.5 col-span-1 flex items-center gap-2.5">
            <row.icon className="w-3.5 h-3.5 text-slate-600 shrink-0" />
            <span className="text-xs text-slate-400">{row.label}</span>
          </div>
          {row.values.map((val, j) => (
            <div key={j} className="p-3.5 flex items-center justify-center">
              {typeof val === "boolean" ? (
                val ? (
                  <div className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center">
                    <Check className="w-3 h-3 text-emerald-400" />
                  </div>
                ) : (
                  <div className="w-5 h-5 rounded-full bg-white/5 flex items-center justify-center">
                    <X className="w-3 h-3 text-slate-700" />
                  </div>
                )
              ) : (
                <span className={cn("text-xs font-medium text-center", j === 2 ? "text-violet-300" : "text-slate-400")}>
                  {val}
                </span>
              )}
            </div>
          ))}
        </div>
      ))}

      {/* CTA row */}
      <div className="grid grid-cols-5 p-4" style={{ background: "rgba(255,255,255,0.02)" }}>
        <div className="col-span-1" />
        {plans.map((plan) => (
          <div key={plan.id} className="flex justify-center px-2">
            {plan.id === "free" ? (
              <span className="text-xs text-slate-600 italic">Atual</span>
            ) : (
              <button
                onClick={() => onUpgrade(plan)}
                className={cn(
                  "text-xs font-semibold px-3 py-1.5 rounded-lg transition-all duration-150 cursor-pointer",
                  plan.popular
                    ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white"
                    : "text-slate-300 hover:text-white"
                )}
                style={!plan.popular ? { background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)" } : {}}
              >
                {plan.id === "enterprise" ? "Contato" : "Assinar"}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────
export default function PlanosPage() {
  const [billing, setBilling] = useState<Billing>("monthly");
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [pageLoaded, setPageLoaded] = useState(false);

  const currentPlan = PLANS[0]; // free

  useEffect(() => {
    const t = setTimeout(() => setPageLoaded(true), 50);
    return () => clearTimeout(t);
  }, []);

  function handleUpgrade(plan: Plan) {
    setSelectedPlan(plan);
    setModalOpen(true);
  }

  return (
    <div
      className="min-h-screen relative overflow-x-hidden"
      style={{ background: "rgb(8,9,14)" }}
    >
      <BackgroundOrbs />

      {/* Content */}
      <div className="relative z-10 max-w-6xl mx-auto px-6 py-16">

        {/* Hero section */}
        <div
          className="text-center mb-16 transition-all duration-700 ease-out"
          style={{
            opacity: pageLoaded ? 1 : 0,
            transform: pageLoaded ? "translateY(0)" : "translateY(24px)",
          }}
        >
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-6 text-xs font-medium text-violet-300"
            style={{ background: "rgba(139,92,246,0.12)", border: "1px solid rgba(139,92,246,0.25)" }}>
            <Sparkles className="w-3.5 h-3.5" />
            Planos e preços
          </div>

          <h1 className="text-5xl sm:text-6xl font-bold text-white mb-4 tracking-tight leading-tight">
            Escolha o plano<br />
            <span
              className="bg-clip-text text-transparent"
              style={{ backgroundImage: "linear-gradient(135deg, #a78bfa, #818cf8, #6366f1)" }}
            >
              certo para você.
            </span>
          </h1>

          <p className="text-lg text-slate-400 max-w-xl mx-auto mb-10 leading-relaxed">
            Simule o impacto da Reforma Tributária no seu e-commerce.
            Comece grátis e desbloqueie funcionalidades conforme cresce.
          </p>

          {/* Billing toggle */}
          <div
            className="inline-flex items-center rounded-full p-1 gap-1"
            style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.08)" }}
          >
            <button
              onClick={() => setBilling("monthly")}
              className={cn(
                "px-5 py-2 rounded-full text-sm font-medium transition-all duration-200 cursor-pointer",
                billing === "monthly" ? "bg-white text-black" : "text-slate-400 hover:text-white"
              )}
            >
              Mensal
            </button>
            <button
              onClick={() => setBilling("annual")}
              className={cn(
                "px-5 py-2 rounded-full text-sm font-medium transition-all duration-200 cursor-pointer flex items-center gap-2",
                billing === "annual" ? "bg-white text-black" : "text-slate-400 hover:text-white"
              )}
            >
              Anual
              <span
                className="px-2 py-0.5 rounded-full text-[10px] font-bold"
                style={
                  billing === "annual"
                    ? { background: "rgb(16,185,129)", color: "white" }
                    : { background: "rgba(16,185,129,0.2)", color: "rgb(52,211,153)" }
                }
              >
                -20%
              </span>
            </button>
          </div>
        </div>

        {/* Plan cards */}
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-20 transition-all duration-700 ease-out"
          style={{
            opacity: pageLoaded ? 1 : 0,
            transform: pageLoaded ? "translateY(0)" : "translateY(32px)",
            transitionDelay: "150ms",
          }}
        >
          {PLANS.map((plan) => (
            <PlanCard
              key={plan.id}
              plan={plan}
              billing={billing}
              isCurrentPlan={plan.id === currentPlan.id}
              onUpgrade={handleUpgrade}
            />
          ))}
        </div>

        {/* Trust signals */}
        <div
          className="flex flex-wrap items-center justify-center gap-6 mb-20 text-xs text-slate-600 transition-all duration-700 ease-out"
          style={{
            opacity: pageLoaded ? 1 : 0,
            transitionDelay: "250ms",
          }}
        >
          {[
            "✓ Cancele quando quiser",
            "✓ 14 dias de garantia",
            "✓ Sem taxa de setup",
            "✓ Dados protegidos (LGPD)",
            "✓ Suporte em português",
          ].map((t) => (
            <span key={t} className="text-slate-500">{t}</span>
          ))}
        </div>

        {/* Comparison table */}
        <div
          className="transition-all duration-700 ease-out"
          style={{
            opacity: pageLoaded ? 1 : 0,
            transform: pageLoaded ? "translateY(0)" : "translateY(40px)",
            transitionDelay: "300ms",
          }}
        >
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-white mb-2">Compare todos os planos</h2>
            <p className="text-sm text-slate-500">Tudo o que cada plano inclui, lado a lado</p>
          </div>
          <ComparisonTable onUpgrade={handleUpgrade} plans={PLANS} />
        </div>

        {/* Bottom CTA */}
        <div
          className="text-center mt-20 transition-all duration-700 ease-out"
          style={{
            opacity: pageLoaded ? 1 : 0,
            transitionDelay: "400ms",
          }}
        >
          <div
            className="inline-block px-10 py-10 rounded-2xl"
            style={{ background: "rgba(139,92,246,0.08)", border: "1px solid rgba(139,92,246,0.2)" }}
          >
            <h3 className="text-xl font-bold text-white mb-2">Precisa de algo personalizado?</h3>
            <p className="text-sm text-slate-400 mb-5 max-w-sm">
              Para redes com múltiplas marcas ou consultorias tributárias, temos planos sob medida.
            </p>
            <button
              onClick={() => handleUpgrade(PLANS[3])}
              className="px-6 py-2.5 rounded-xl text-sm font-semibold text-white transition-all duration-200 cursor-pointer"
              style={{ background: "rgba(139,92,246,0.3)", border: "1px solid rgba(139,92,246,0.4)" }}
            >
              Falar com a equipe comercial →
            </button>
          </div>
        </div>
      </div>

      {/* Upgrade Modal */}
      {selectedPlan && selectedPlan.id !== "free" && (
        <UpgradeModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          currentPlan={currentPlan}
          targetPlan={selectedPlan}
          billing={billing}
        />
      )}
    </div>
  );
}
