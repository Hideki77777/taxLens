"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Shield, ArrowRight, CheckCircle2, TrendingDown, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const valueProps = [
  { icon: BarChart3, text: "Simulações CBS/IBS com dados oficiais do governo" },
  { icon: TrendingDown, text: "Identifique créditos recuperáveis em segundos" },
  { icon: CheckCircle2, text: "Alertas de impacto antes da reforma entrar em vigor" },
];

export default function LoginPage() {
  const router = useRouter();

  function handleGovBr() {
    router.push("/onboarding");
  }

  return (
    <div className="flex min-h-screen">
      {/* Left panel - Brand + Value Proposition */}
      <div className="relative hidden w-[52%] flex-col justify-between bg-brand-gradient p-12 lg:flex">
        {/* Subtle grid overlay */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M0 0h1v40H0zM40 0h1v40h-1zM0 0v1h40V0zM0 40v1h40v-1z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
          aria-hidden="true"
        />

        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm">
            <Shield className="h-5 w-5 text-white" aria-hidden="true" />
          </div>
          <div>
            <span className="text-xl font-bold text-white tracking-tight">TaxLens</span>
            <span className="ml-2 rounded-full bg-white/20 px-2 py-0.5 text-xs font-medium text-blue-200">
              Beta
            </span>
          </div>
        </div>

        {/* Main value prop - Marketing: customer language + urgency */}
        <div className="flex flex-col gap-8">
          <div>
            <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-blue-300">
              Reforma Tributária Brasileira
            </p>
            <h1 className="text-4xl font-bold leading-tight text-white text-balance">
              A reforma tributária,
              <br />
              <span className="text-blue-200">traduzida em dados</span>
              <br />
              para o seu negócio.
            </h1>
            <p className="mt-4 text-lg text-blue-200/90 leading-relaxed max-w-md">
              CBS, IBS e Imposto Seletivo calculados com precisão. Insights acionáveis para você agir antes da mudança chegar.
            </p>
          </div>

          {/* Value props */}
          <div className="flex flex-col gap-3">
            {valueProps.map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10">
                  <Icon className="h-4 w-4 text-blue-300" aria-hidden="true" />
                </div>
                <p className="text-sm text-blue-100">{text}</p>
              </div>
            ))}
          </div>

          {/* Social proof */}
          <div className="rounded-xl border border-white/10 bg-white/5 px-5 py-4 backdrop-blur-sm">
            <p className="text-sm font-medium text-white">
              &ldquo;Economizamos R$&nbsp;240k em créditos tributários que não saberíamos recuperar sem o TaxLens.&rdquo;
            </p>
            <div className="mt-3 flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-xs font-bold text-white">
                MR
              </div>
              <div>
                <p className="text-xs font-semibold text-white">Marcos Ribeiro</p>
                <p className="text-xs text-blue-300">CFO · Indústria Alimentícia · SP</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom reform phase indicator */}
        <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-sm">
          <div className="h-2 w-2 rounded-full bg-amber-400 animate-pulse-subtle" aria-hidden="true" />
          <p className="text-xs text-blue-200">
            <strong className="text-white">2026:</strong> Fase de testes CBS/IBS em andamento · Prepare seu negócio agora
          </p>
        </div>
      </div>

      {/* Right panel - Login form */}
      <div className="flex flex-1 flex-col items-center justify-center bg-slate-50 px-6 py-12 lg:px-12">
        <div className="w-full max-w-[420px]">
          {/* Mobile logo */}
          <div className="mb-8 flex items-center gap-2 lg:hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-900">
              <Shield className="h-4 w-4 text-white" aria-hidden="true" />
            </div>
            <span className="text-lg font-bold text-slate-900">TaxLens</span>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-slate-900">
              Acesse o ambiente seguro
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">
              Seus dados tributários protegidos com criptografia de ponta.
            </p>
          </div>

          {/* Gov.br auth - primary CTA (marketing: trust + authority) */}
          <div className="mb-6">
            <Button
              variant="default"
              size="lg"
              className="w-full gap-3 h-12"
              onClick={handleGovBr}
            >
              <div className="flex h-5 w-5 items-center justify-center rounded-sm bg-white/20 text-[9px] font-black leading-none text-white">
                gov
              </div>
              Autenticar com e-CNPJ (gov.br)
              <ArrowRight className="h-4 w-4" />
            </Button>
            <p className="mt-2 text-center text-xs text-slate-500">
              Autenticação ICP-Brasil · Certificado A1 ou A3
            </p>
          </div>

          {/* Divider */}
          <div className="relative mb-6" aria-hidden="true">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-slate-50 px-4 text-xs text-slate-400">
                ou acesse com e-mail
              </span>
            </div>
          </div>

          {/* Email/password form */}
          <form className="flex flex-col gap-4" noValidate action="/onboarding">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="email" className="text-sm font-medium">E-mail corporativo</label>
              <Input
                id="email"
                type="email"
                placeholder="voce@empresa.com.br"
                required
                autoComplete="email"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="password" className="text-sm font-medium">Senha</label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                required
                autoComplete="current-password"
              />
              <div className="flex justify-end">
                <Link
                  href="/recuperar-senha"
                  className="text-xs text-blue-700 hover:text-blue-900 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
                >
                  Esqueci minha senha
                </Link>
              </div>
            </div>

            <Button type="submit" variant="default" size="lg" className="w-full mt-2">
              Entrar na plataforma
            </Button>
          </form>

          {/* Register link */}
          <p className="mt-6 text-center text-sm text-slate-500">
            Ainda não tem conta?{" "}
            <Link
              href="/cadastro"
              className="font-medium text-blue-700 hover:text-blue-900 hover:underline"
            >
              Crie sua conta gratuita
            </Link>
          </p>

          {/* Trust indicators */}
          <div className="mt-8 flex items-center justify-center gap-4 text-xs text-slate-400">
            <span className="flex items-center gap-1">
              <Shield className="h-3 w-3" aria-hidden="true" />
              SSL 256-bit
            </span>
            <span aria-hidden="true">·</span>
            <span>LGPD Compliance</span>
            <span aria-hidden="true">·</span>
            <span>ISO 27001</span>
          </div>
        </div>
      </div>
    </div>
  );
}
