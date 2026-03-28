"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronLeft,
  Search,
  Target,
  User,
  BookOpen,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { lookupCompanyProfileByCnpj, saveCompanyProfile } from "@/lib/company-profile";
import type { CompanyProfile, OnboardingData } from "@/lib/types";
import { formatCNPJ, maskCNPJ } from "@/lib/utils";

interface Option {
  value: string;
  label: string;
  description: string;
  emoji: string;
}

interface ChoiceStep {
  id: "role" | "companySize" | "taxRegime" | "knowledgeLevel";
  question: string;
  subtitle: string;
  icon: React.ReactNode;
  options: Option[];
}

const CHOICE_STEPS: ChoiceStep[] = [
  {
    id: "role",
    question: "Qual é o seu papel na empresa?",
    subtitle: "Isso nos ajuda a priorizar os insights e a linguagem mais útil para você.",
    icon: <User className="h-5 w-5" />,
    options: [
      { value: "socio", label: "Empresário / Sócio", description: "Decido os rumos do negócio", emoji: "🏢" },
      { value: "cfo", label: "Diretor Financeiro", description: "Respondo pelo resultado financeiro", emoji: "📊" },
      { value: "contador", label: "Contador / Fiscal", description: "Acompanho obrigações e enquadramentos", emoji: "🧮" },
      { value: "gestor", label: "Gestor / Analista", description: "Apoio decisões e execução", emoji: "📋" },
    ],
  },
  {
    id: "companySize",
    question: "Confirmando o porte da sua empresa",
    subtitle: "Usamos o CNPJ para sugerir um porte inicial, mas você pode ajustar se quiser.",
    icon: <Building2 className="h-5 w-5" />,
    options: [
      { value: "mei", label: "MEI", description: "Faturamento até R$ 81 mil/ano", emoji: "🌱" },
      { value: "me_epp", label: "ME / EPP", description: "Faturamento até R$ 4,8 milhões/ano", emoji: "🏪" },
      { value: "media", label: "Média empresa", description: "Faturamento até R$ 78 milhões/ano", emoji: "🏭" },
      { value: "grande", label: "Grande empresa", description: "Faturamento acima de R$ 78 milhões", emoji: "🏗️" },
    ],
  },
  {
    id: "taxRegime",
    question: "Qual é o regime tributário atual?",
    subtitle: "Também deixamos uma sugestão inicial com base no perfil da empresa.",
    icon: <BookOpen className="h-5 w-5" />,
    options: [
      { value: "simples", label: "Simples Nacional", description: "Recolhimento unificado simplificado", emoji: "🟢" },
      { value: "presumido", label: "Lucro Presumido", description: "Base estimada pelo fisco", emoji: "🔵" },
      { value: "real", label: "Lucro Real", description: "Apuração pelo resultado efetivo", emoji: "🟣" },
      { value: "naosabemos", label: "Ainda vou confirmar", description: "Quero seguir sem travar o fluxo", emoji: "🤔" },
    ],
  },
  {
    id: "knowledgeLevel",
    question: "Como você avalia seu conhecimento sobre a Reforma Tributária?",
    subtitle: "Sem julgamentos - só queremos calibrar a profundidade das explicações.",
    icon: <Target className="h-5 w-5" />,
    options: [
      { value: "iniciante", label: "Iniciante", description: "Ouvi falar, mas não me aprofundei", emoji: "🌱" },
      { value: "intermediario", label: "Intermediário", description: "Conheço CBS e IBS, mas tenho dúvidas", emoji: "📘" },
      { value: "avancado", label: "Avançado", description: "Acompanho a LC 214/2025 de perto", emoji: "🎯" },
    ],
  },
];

const ROLE_LABELS: Record<string, string> = {
  socio: "Empresário",
  cfo: "Diretor Financeiro",
  contador: "Contador",
  gestor: "Gestor",
};

const SIZE_LABELS: Record<string, string> = {
  mei: "MEI",
  me_epp: "ME / EPP",
  media: "Média empresa",
  grande: "Grande empresa",
};

const REGIME_LABELS: Record<string, string> = {
  simples: "Simples Nacional",
  presumido: "Lucro Presumido",
  real: "Lucro Real",
  naosabemos: "A confirmar",
};

const KNOWLEDGE_MESSAGES: Record<string, string> = {
  iniciante: "Vamos guiar você passo a passo - sem jargões.",
  intermediario: "Vamos ao essencial com contexto suficiente.",
  avancado: "Você vai direto aos números e insights técnicos.",
};

export default function OnboardingPage() {
  const router = useRouter();
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [cnpj, setCnpj] = useState("12.345.678/0001-90");
  const [companyProfile, setCompanyProfile] = useState<CompanyProfile | null>(null);
  const [companyError, setCompanyError] = useState("");
  const [loadingCompany, setLoadingCompany] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      const existing = localStorage.getItem("taxlens_onboarding");
      if (existing) {
        const data: OnboardingData = JSON.parse(existing);
        if (data.completedAt) {
          router.replace("/simulacao");
          return;
        }
      }
    } catch {
      // ignore
    }
  }, [router, close]);

  const totalSteps = CHOICE_STEPS.length + 1;
  const currentChoiceStep = stepIndex > 0 ? CHOICE_STEPS[stepIndex - 1] : null;
  const selectedValue = currentChoiceStep ? answers[currentChoiceStep.id] : "";
  const canContinue = stepIndex === 0 ? !!companyProfile : !!selectedValue;
  const isLastChoiceStep = stepIndex === totalSteps - 1;

  const companySummary = useMemo(() => {
    if (!companyProfile) return [];
    return [
      { label: "Empresa", value: companyProfile.nomeFantasia || companyProfile.razaoSocial },
      { label: "CNPJ", value: companyProfile.cnpj },
      { label: "Cidade", value: `${companyProfile.cidade} - ${companyProfile.estado}` },
      { label: "Regime sugerido", value: REGIME_LABELS[companyProfile.taxRegime] ?? companyProfile.taxRegime },
    ];
  }, [companyProfile]);

  if (!mounted) return null;

  async function handleLookupCompany() {
    const raw = cnpj.replace(/\D/g, "");
    if (raw.length !== 14) {
      setCompanyError("Informe um CNPJ válido com 14 dígitos.");
      return;
    }

    setLoadingCompany(true);
    setCompanyError("");

    try {
      const profile = lookupCompanyProfileByCnpj(raw);
      if (!profile) {
        setCompanyError("Não foi possível identificar essa empresa.");
        return;
      }

      setCompanyProfile(profile);
      setCnpj(formatCNPJ(raw));
      setAnswers((prev) => ({
        ...prev,
        companySize: profile.companySize,
        taxRegime: profile.taxRegime,
      }));
    } finally {
      setLoadingCompany(false);
    }
  }

  function handleSelect(value: string) {
    if (!currentChoiceStep) return;
    setAnswers((prev) => ({ ...prev, [currentChoiceStep.id]: value }));
  }

  function handleContinue() {
    if (!canContinue) return;

    if (stepIndex === 0) {
      setStepIndex(1);
      return;
    }

    if (isLastChoiceStep) {
      setShowSummary(true);
      return;
    }

    setStepIndex((current) => current + 1);
  }

  function handleBack() {
    if (showSummary) {
      setShowSummary(false);
      return;
    }
    setStepIndex((current) => Math.max(0, current - 1));
  }

  function handleStart() {
    if (!companyProfile) return;

    const data: OnboardingData = {
      cnpj: companyProfile.cnpj,
      razaoSocial: companyProfile.razaoSocial,
      nomeFantasia: companyProfile.nomeFantasia,
      cnae: companyProfile.cnae,
      estado: companyProfile.estado,
      cidade: companyProfile.cidade,
      role: answers.role,
      companySize: answers.companySize,
      taxRegime: answers.taxRegime,
      knowledgeLevel: (answers.knowledgeLevel as OnboardingData["knowledgeLevel"]) ?? "iniciante",
      completedAt: new Date().toISOString(),
    };

    const finalCompanyProfile: CompanyProfile = {
      ...companyProfile,
      companySize: answers.companySize || companyProfile.companySize,
      taxRegime: answers.taxRegime || companyProfile.taxRegime,
    };

    try {
      localStorage.setItem("taxlens_onboarding", JSON.stringify(data));
      saveCompanyProfile(finalCompanyProfile);
    } catch {
      // ignore
    }

    router.push("/simulacao");
  }

  if (showSummary && companyProfile) {
    const knowledgeMsg = KNOWLEDGE_MESSAGES[answers.knowledgeLevel] ?? "";

    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 px-4 py-12">
        <div className="w-full max-w-lg">
          <div className="mb-8">
            <TaxLensLogo />
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 shadow-sm">
            <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950">
              <CheckCircle2 className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>

            <h1 className="mb-2 text-2xl font-bold text-slate-900 dark:text-slate-100">
              Empresa reconhecida. Vamos simular.
            </h1>
            <p className="mb-6 text-slate-500 dark:text-slate-400 leading-relaxed">
              {companyProfile.nomeFantasia || companyProfile.razaoSocial} já entra na simulação com dados base do CNPJ fake.
              {" "}{knowledgeMsg}
            </p>

            <div className="mb-8 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-4 space-y-2.5">
              <ProfileRow label="Empresa" value={companyProfile.nomeFantasia || companyProfile.razaoSocial} />
              <ProfileRow label="CNPJ" value={companyProfile.cnpj} />
              <ProfileRow label="Papel" value={ROLE_LABELS[answers.role] ?? answers.role} />
              <ProfileRow label="Porte" value={SIZE_LABELS[answers.companySize] ?? answers.companySize} />
              <ProfileRow label="Regime" value={REGIME_LABELS[answers.taxRegime] ?? answers.taxRegime} />
              <ProfileRow label="Cidade" value={`${companyProfile.cidade} - ${companyProfile.estado}`} />
            </div>

            <Button onClick={handleStart} size="lg" className="w-full gap-2 h-12">
              Iniciar simulação <ArrowRight className="h-4 w-4" />
            </Button>

            <p className="mt-3 text-center text-xs text-slate-400">
              Para o hackathon, os dados da empresa são gerados por um mock local a partir do CNPJ informado.
            </p>
          </div>

          <button
            onClick={handleBack}
            className="mt-4 flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors mx-auto"
          >
            <ChevronLeft className="h-4 w-4" /> Voltar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 px-4 py-12">
      <div className="w-full max-w-lg">
        <div className="mb-8 flex items-center justify-between">
          <TaxLensLogo />

          <div className="flex items-center gap-1.5">
            {Array.from({ length: totalSteps }).map((_, i) => (
              <div
                key={i}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i < stepIndex
                    ? "w-6 bg-blue-600"
                    : i === stepIndex
                    ? "w-8 bg-blue-600"
                    : "w-1.5 bg-slate-200 dark:bg-slate-700"
                }`}
              />
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 shadow-sm">
          <div className="mb-5 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400">
            {stepIndex === 0 ? <Building2 className="h-5 w-5" /> : currentChoiceStep?.icon}
          </div>

          <div className="mb-2 text-xs font-semibold uppercase tracking-widest text-blue-600 dark:text-blue-400">
            Etapa {stepIndex + 1} de {totalSteps}
          </div>

          {stepIndex === 0 ? (
            <>
              <h1 className="mb-2 text-xl font-bold text-slate-900 dark:text-slate-100 leading-tight">
                Informe o CNPJ da empresa
              </h1>
              <p className="mb-7 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                Para o hackathon, vamos simular uma consulta automática e já antecipar porte, regime e estrutura básica da empresa.
              </p>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Input
                    value={cnpj}
                    onChange={(event) => {
                      setCnpj(maskCNPJ(event.target.value));
                      setCompanyProfile(null);
                      setCompanyError("");
                    }}
                    placeholder="00.000.000/0000-00"
                    inputMode="numeric"
                    className="h-12 text-base"
                  />
                  {companyError && <p className="text-xs text-red-500">{companyError}</p>}
                </div>

                <Button onClick={handleLookupCompany} size="lg" className="w-full gap-2 h-12">
                  {loadingCompany ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                  Identificar empresa
                </Button>

                {companyProfile && (
                  <div className="rounded-xl border border-green-200 dark:border-green-900 bg-green-50 dark:bg-green-950/20 p-4 space-y-2">
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 mt-0.5 text-green-600 dark:text-green-400" />
                      <div>
                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {companyProfile.nomeFantasia || companyProfile.razaoSocial}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {companyProfile.cnpj} • {companyProfile.cidade} - {companyProfile.estado}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-2 pt-1">
                      {companySummary.map((item) => (
                        <ProfileRow key={item.label} label={item.label} value={item.value} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : currentChoiceStep ? (
            <>
              <h1 className="mb-2 text-xl font-bold text-slate-900 dark:text-slate-100 leading-tight">
                {currentChoiceStep.question}
              </h1>
              <p className="mb-7 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                {currentChoiceStep.subtitle}
              </p>

              <div className={`grid gap-3 ${currentChoiceStep.options.length === 3 ? "grid-cols-1" : "grid-cols-2"}`}>
                {currentChoiceStep.options.map((option) => {
                  const isSelected = selectedValue === option.value;
                  return (
                    <button
                      key={option.value}
                      onClick={() => handleSelect(option.value)}
                      className={`group relative flex flex-col gap-1 rounded-xl border-2 p-4 text-left transition-all duration-150 ${
                        isSelected
                          ? "border-blue-600 bg-blue-50 dark:bg-blue-950/60 dark:border-blue-500"
                          : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 hover:border-blue-300 dark:hover:border-blue-700 hover:bg-blue-50/50 dark:hover:bg-slate-800"
                      }`}
                    >
                      <span className="text-xl leading-none">{option.emoji}</span>
                      <span className={`text-sm font-semibold leading-tight ${isSelected ? "text-blue-700 dark:text-blue-300" : "text-slate-800 dark:text-slate-200"}`}>
                        {option.label}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400 leading-snug">
                        {option.description}
                      </span>
                      {isSelected && (
                        <div className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-blue-600">
                          <CheckCircle2 className="h-3 w-3 text-white" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </>
          ) : null}

          <Button onClick={handleContinue} disabled={!canContinue} size="lg" className="mt-7 w-full gap-2 h-12">
            {isLastChoiceStep && stepIndex > 0 ? "Ver resumo" : "Continuar"}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>

        {stepIndex > 0 && (
          <button
            onClick={handleBack}
            className="mt-4 flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors mx-auto"
          >
            <ChevronLeft className="h-4 w-4" /> Voltar
          </button>
        )}
      </div>
    </div>
  );
}

function ProfileRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 text-sm">
      <span className="text-slate-500 dark:text-slate-400">{label}</span>
      <span className="font-medium text-right text-slate-800 dark:text-slate-200">{value}</span>
    </div>
  );
}

function TaxLensLogo() {
  return (
    <div className="flex items-center gap-2.5">
      <svg width="32" height="32" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <circle cx="50" cy="50" r="44" stroke="#1a2e44" strokeWidth="7" fill="none" />
        <circle cx="50" cy="50" r="30" stroke="#1a9e8a" strokeWidth="7" fill="none" />
        <polygon points="50,2 45,16 55,16" fill="#1a2e44" />
        <polygon points="50,98 45,84 55,84" fill="#1a2e44" />
        <polygon points="2,50 16,45 16,55" fill="#1a2e44" />
        <polygon points="98,50 84,45 84,55" fill="#1a2e44" />
        <rect x="36" y="38" width="8" height="22" rx="2" fill="#1a9e8a" />
        <rect x="46" y="30" width="8" height="30" rx="2" fill="#1a9e8a" />
        <rect x="56" y="42" width="8" height="18" rx="2" fill="#1a9e8a" />
      </svg>
      <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
        T<span className="text-[#1a9e8a]">·</span>AXLENS
      </span>
    </div>
  );
}
