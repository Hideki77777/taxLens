"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Lock, Sparkles, ArrowRight, Check } from "lucide-react";

interface PaywallGateProps {
  featureName: string;
  description?: string;
  highlights?: string[];
  children: React.ReactNode;
  locked?: boolean;
}

export function PaywallGate({
  featureName,
  description = "Esta funcionalidade está disponível nos planos pagos.",
  highlights = [],
  children,
  locked = true,
}: PaywallGateProps) {
  if (!locked) return <>{children}</>;

  return (
    <div className="relative rounded-xl overflow-hidden min-h-[200px]">
      {/* Blurred preview */}
      <div
        className="pointer-events-none select-none"
        style={{ filter: "blur(8px)", opacity: 0.4, userSelect: "none" }}
        aria-hidden="true"
      >
        {children}
      </div>

      {/* Paywall overlay */}
      <div
        className="absolute inset-0 flex items-center justify-center"
        style={{ background: "rgba(8,9,14,0.75)", backdropFilter: "blur(2px)" }}
      >
        <div className="text-center p-8 max-w-sm">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
            style={{ background: "rgba(139,92,246,0.15)", border: "1px solid rgba(139,92,246,0.3)" }}
          >
            <Lock className="w-6 h-6 text-violet-400" />
          </div>

          <h3 className="text-white font-bold text-base mb-2">{featureName}</h3>
          <p className="text-slate-400 text-sm mb-5 leading-relaxed">{description}</p>

          {highlights.length > 0 && (
            <ul className="space-y-1.5 mb-5 text-left">
              {highlights.map((h) => (
                <li key={h} className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span className="text-xs text-slate-400">{h}</span>
                </li>
              ))}
            </ul>
          )}

          <Link
            href="/planos"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-all duration-200 cursor-pointer"
            style={{ background: "linear-gradient(135deg, #7c3aed, #6d28d9)" }}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Ver planos
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}

// ─── Simulation limit banner ──────────────────
export function SimulationLimitBanner({ used, limit }: { used: number; limit: number }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 200);
    return () => clearTimeout(t);
  }, []);

  if (used < limit) return null;

  return (
    <div
      className="rounded-xl p-4 flex items-center gap-4 transition-all duration-500"
      style={{
        background: "linear-gradient(135deg, rgba(139,92,246,0.12), rgba(99,102,241,0.08))",
        border: "1px solid rgba(139,92,246,0.25)",
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(-8px)",
      }}
    >
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
        style={{ background: "rgba(139,92,246,0.2)" }}
      >
        <Lock className="w-5 h-5 text-violet-400" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-white">
          Você usou sua simulação gratuita
        </p>
        <p className="text-xs text-slate-400 mt-0.5">
          Faça upgrade para simular sem limites e desbloquear o dashboard completo.
        </p>
      </div>
      <Link
        href="/planos"
        className="shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white transition-all cursor-pointer"
        style={{ background: "linear-gradient(135deg, #7c3aed, #6d28d9)" }}
      >
        Upgrade <ArrowRight className="w-3 h-3" />
      </Link>
    </div>
  );
}
