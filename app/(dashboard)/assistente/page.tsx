"use client";

import { useState, useRef, useEffect } from "react";
import type { Metadata } from "next";
import { Send, Sparkles, RefreshCw, MessageSquare } from "lucide-react";
import { Header } from "@/components/shared/header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn, formatDatetime } from "@/lib/utils";
import type { ChatMessage } from "@/lib/types";

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: "welcome",
    role: "assistant",
    content:
      "Olá! Sou o **Assistente Tributário TaxLens**. Estou aqui para ajudar com dúvidas sobre a Reforma Tributária - CBS, IBS, Imposto Seletivo, créditos recuperáveis e estratégias de adaptação.\n\nComo posso ajudar o seu negócio hoje?",
    createdAt: new Date().toISOString(),
  },
];

const SUGGESTED_QUESTIONS = [
  "Como funciona a não-cumulatividade do CBS?",
  "Qual o impacto da reforma no setor de serviços?",
  "Como calcular créditos recuperáveis de IBS?",
  "O que muda para empresas do Simples Nacional?",
  "Explique a fase de transição entre 2026 e 2033",
  "Quais setores têm redução de alíquota na reforma?",
];

function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";

  return (
    <div
      className={cn(
        "flex gap-3 animate-slide-up",
        isUser ? "flex-row-reverse" : "flex-row"
      )}
    >
      {/* Avatar */}
      <div
        className={cn(
          "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold",
          isUser
            ? "bg-blue-900 text-white"
            : "bg-slate-900 text-white"
        )}
        aria-hidden="true"
      >
        {isUser ? "CF" : <Sparkles className="h-3.5 w-3.5" />}
      </div>

      {/* Bubble */}
      <div
        className={cn(
          "max-w-[75%] rounded-xl px-4 py-3 text-sm leading-relaxed",
          isUser
            ? "bg-blue-900 text-white rounded-tr-sm"
            : "bg-white border border-slate-200 text-slate-800 rounded-tl-sm shadow-card"
        )}
      >
        {/* Render simple markdown-like formatting */}
        {message.content.split("\n").map((line, i) => (
          <p
            key={i}
            className={i > 0 ? "mt-1.5" : ""}
            dangerouslySetInnerHTML={{
              __html: line
                .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
                .replace(/`(.*?)`/g, '<code class="rounded bg-black/10 px-1 font-mono text-xs">$1</code>'),
            }}
          />
        ))}
        <p
          className={cn(
            "mt-2 text-[10px]",
            isUser ? "text-blue-200" : "text-slate-400"
          )}
        >
          {formatDatetime(message.createdAt)}
        </p>
      </div>
    </div>
  );
}

// Simulated AI responses
function getSimulatedResponse(question: string): string {
  const q = question.toLowerCase();

  if (q.includes("cbs") && q.includes("não-cumulativ")) {
    return "A **não-cumulatividade do CBS** funciona de forma ampla: toda CBS paga em etapas anteriores da cadeia produtiva gera crédito para compensação. Isso inclui:\n\n- Insumos e materiais adquiridos\n- Serviços contratados\n- Imobilizado (depreciação)\n- Energia elétrica utilizada na produção\n\nEsse mecanismo elimina a cumulatividade do PIS/COFINS atual, especialmente para empresas no regime Lucro Real. O resultado é uma redução significativa do ônus tributário na cadeia.";
  }

  if (q.includes("serviço") || q.includes("serviços")) {
    return "O setor de **prestação de serviços** terá mudanças expressivas com a reforma:\n\n- O **ISS municipal** (hoje 2% a 5%) é substituído pelo **IBS**, que pode chegar a 26,5%\n- Porém, o modelo não-cumulativo cria créditos sobre despesas de pessoal (`crédito de folha`) e insumos\n- Empresas que hoje pagam 9,25% de PIS/COFINS + 5% de ISS podem ter alíquota similar ou até menor\n\nO impacto real depende muito da estrutura de custos. Simule seu cenário para ver o número preciso.";
  }

  if (q.includes("crédito") || q.includes("recuperáv")) {
    return "Para calcular **créditos recuperáveis de CBS/IBS**, considere:\n\n1. **Créditos de entrada**: CBS/IBS pago na compra de insumos e mercadorias\n2. **Créditos de ativo fixo**: proporcional à depreciação do imobilizado\n3. **Créditos de pessoal** (apenas CBS): percentual sobre folha de pagamento\n4. **Créditos de energia**: para indústrias com consumo significativo\n\nO saldo credor pode ser **ressarcido em até 60 dias** ou utilizado para compensar outros tributos federais. Isso representa uma melhoria significativa em relação ao PIS/COFINS atual.";
  }

  if (q.includes("simples")) {
    return "Empresas do **Simples Nacional** têm tratamento diferenciado na reforma:\n\n- O Simples permanece como regime unificado de tributação\n- A CBS e o IBS são **substituídos por alíquotas do Simples** proporcionais\n- Não haverá cobrança dupla\n- O crédito gerado para o comprador de empresa do Simples será calculado por estimativa\n\nA reforma cria incentivos para que Simples permaneçam no regime, com alíquotas competitivas e menor burocracia.";
  }

  if (q.includes("transiç") || q.includes("2026") || q.includes("2033")) {
    return "A **fase de transição** segue este cronograma:\n\n- **2026-2027**: CBS 0,9% + IBS 0,1% em modo teste (compensados integralmente)\n- **2028**: CBS plena (8,8%). IBS inicia em 5%. PIS/COFINS extintos\n- **2029-2032**: IBS aumenta gradualmente (10% -> 40%), com redução proporcional de ICMS/ISS\n- **2033**: Sistema dual IVA completamente vigente\n\nUse este período para adaptar sistemas, precificação e contratos antes do impacto pleno.";
  }

  return `Ótima pergunta sobre **${question}**.\n\nCom base na legislação da Reforma Tributária (LC 214/2025), posso fornecer uma análise detalhada. Para uma resposta mais precisa ao contexto da sua empresa, recomendo realizar uma **simulação com seus dados específicos** na plataforma.\n\nHá mais algum aspecto da reforma sobre o qual você gostaria de saber?`;
}

export default function AssistentePage() {
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function sendMessage(content: string) {
    if (!content.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: content.trim(),
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    // Simulate AI response latency
    await new Promise((r) => setTimeout(r, 900 + Math.random() * 600));

    const assistantMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: "assistant",
      content: getSimulatedResponse(content),
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, assistantMsg]);
    setIsLoading(false);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-0px)]">
      <Header
        title="Assistente Tributário"
        subtitle="IA de suporte à decisão fiscal · Reforma Tributária LC 214/2025"
      />

      <div className="flex flex-1 overflow-hidden p-6 gap-6">
        {/* Chat area */}
        <div className="flex flex-1 flex-col overflow-hidden">
          <Card className="flex flex-1 flex-col overflow-hidden">
            {/* Messages */}
            <div
              className="flex-1 overflow-y-auto p-6 flex flex-col gap-5"
              role="log"
              aria-label="Conversa com assistente tributário"
              aria-live="polite"
            >
              {messages.map((msg) => (
                <MessageBubble key={msg.id} message={msg} />
              ))}

              {/* Loading indicator */}
              {isLoading && (
                <div className="flex gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-900">
                    <Sparkles className="h-3.5 w-3.5 text-white" aria-hidden="true" />
                  </div>
                  <div className="rounded-xl rounded-tl-sm border border-slate-200 bg-white px-4 py-3 shadow-card">
                    <div className="flex items-center gap-1.5" aria-label="Assistente digitando">
                      {[0, 1, 2].map((i) => (
                        <span
                          key={i}
                          className="h-1.5 w-1.5 rounded-full bg-slate-400 animate-bounce"
                          style={{ animationDelay: `${i * 0.15}s` }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input area */}
            <div className="border-t border-slate-100 p-4">
              <div className="flex items-end gap-3">
                <div className="flex-1">
                  <label htmlFor="chat-input" className="sr-only">
                    Escreva sua dúvida tributária
                  </label>
                  <textarea
                    ref={inputRef}
                    id="chat-input"
                    rows={2}
                    placeholder="Escreva sua dúvida sobre CBS, IBS, créditos, reforma..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    disabled={isLoading}
                    className={cn(
                      "w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900",
                      "placeholder:text-slate-400",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:border-blue-400 focus-visible:bg-white",
                      "transition-colors duration-150",
                      "disabled:opacity-50"
                    )}
                  />
                  <p className="mt-1 text-[11px] text-slate-400">
                    Enter para enviar · Shift+Enter para nova linha
                  </p>
                </div>
                <Button
                  variant="default"
                  size="icon"
                  className="h-11 w-11 shrink-0 rounded-xl"
                  onClick={() => sendMessage(input)}
                  disabled={!input.trim() || isLoading}
                  aria-label="Enviar mensagem"
                >
                  {isLoading ? (
                    <RefreshCw className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Send className="h-4 w-4" aria-hidden="true" />
                  )}
                </Button>
              </div>
            </div>
          </Card>
        </div>

        {/* Suggested questions sidebar */}
        <div className="hidden w-64 flex-col gap-4 xl:flex">
          <Card className="flex-1">
            <div className="px-4 pt-4 pb-2">
              <div className="flex items-center gap-2 mb-3">
                <MessageSquare className="h-4 w-4 text-blue-700" aria-hidden="true" />
                <p className="text-sm font-semibold text-slate-900">Perguntas frequentes</p>
              </div>
              <p className="text-xs text-slate-500 mb-3">
                Clique para iniciar uma conversa sobre o tema
              </p>
            </div>
            <div className="px-3 pb-4 flex flex-col gap-2">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  onClick={() => sendMessage(q)}
                  disabled={isLoading}
                  className="flex w-full items-start gap-2 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2.5 text-left text-xs text-slate-700 hover:bg-slate-100 hover:border-slate-200 hover:text-slate-900 transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-400" aria-hidden="true" />
                  {q}
                </button>
              ))}
            </div>
          </Card>

          {/* Context note */}
          <Card className="border-blue-100 bg-blue-50/40">
            <div className="p-4">
              <p className="text-xs font-semibold text-blue-800 mb-1">Base de conhecimento</p>
              <p className="text-xs text-blue-700 leading-relaxed">
                LC 214/2025 · PEC 45/2019 · Regulamentações CARF · Pareceres STF
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
