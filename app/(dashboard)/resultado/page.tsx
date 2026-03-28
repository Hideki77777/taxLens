"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Calculator, RefreshCw } from "lucide-react";
import { Header } from "@/components/shared/header";
import { TaxBreakdownResult } from "@/components/resultado/tax-breakdown";
import { Button } from "@/components/ui/button";
import type { TaxCalculationResult } from "@/lib/types";

export default function ResultadoPage() {
  const router = useRouter();
  const [result, setResult] = useState<TaxCalculationResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const stored = sessionStorage.getItem("taxlens_result");
      if (stored) {
        setResult(JSON.parse(stored));
      } else {
        // No result - redirect to simulator
        router.push("/simulacao");
      }
    } catch {
      router.push("/simulacao");
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-slate-500">
          <RefreshCw className="h-6 w-6 animate-spin text-blue-600" aria-label="Carregando resultado" />
          <p className="text-sm">Carregando resultado da simulação...</p>
        </div>
      </div>
    );
  }

  if (!result) return null;

  return (
    <div className="flex flex-col">
      <Header
        title="Resultado da Simulação"
        subtitle={`${result.input.ncm} · ${result.input.description}`}
        actions={
          <Link href="/simulacao">
            <Button variant="default" size="default" className="gap-2">
              <Calculator className="h-4 w-4" /> Nova Simulação
            </Button>
          </Link>
        }
      />

      <div className="flex flex-col gap-4 p-6 max-w-6xl">
        {/* Back nav */}
        <div>
          <Link
            href="/simulacao"
            className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Voltar para o simulador
          </Link>
        </div>

        <TaxBreakdownResult result={result} />
      </div>
    </div>
  );
}
