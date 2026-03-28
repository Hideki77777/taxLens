"use client";

import React, { useEffect, useRef } from "react";
import { TutorialProvider, useTutorialStore } from "@/lib/tutorial-store";
import { useUserPreferences } from "@/lib/user-preferences";
import { getTutorialSteps } from "@/lib/tutorial-steps";
import { TutorialOverlay } from "@/components/shared/tutorial-overlay";

/**
 * Componente interno que detecta se deve iniciar o tutorial
 */
function TutorialInitializer({ children }: { children: React.ReactNode }) {
  const { active, startTutorial } = useTutorialStore();
  const { data, knowledgeLevel, tutorialCompleted, mounted, markTutorialCompleted } = useUserPreferences();
  const startedRef = useRef(false);
  const activeRef = useRef(false);

  useEffect(() => {
    // Esperar pela hidratação do localStorage
    if (!mounted || !data) return;

    // Garantir que o tutorial só seja iniciado uma única vez
    if (startedRef.current) return;

    // Se o onboarding foi completado e o tutorial ainda não foi feito, iniciar após 1s
    if (data.completedAt && !tutorialCompleted && knowledgeLevel) {
      startedRef.current = true;
      const timer = setTimeout(() => {
        const steps = getTutorialSteps(knowledgeLevel);
        startTutorial(steps);
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [mounted, data, tutorialCompleted, knowledgeLevel, startTutorial]);

  // Detectar quando o tutorial encerrou para marcar como concluído
  useEffect(() => {
    if (active) {
      activeRef.current = true;
    } else if (activeRef.current) {
      // Tutorial acabou de ser encerrado (active: true → false)
      activeRef.current = false;
      markTutorialCompleted();
    }
  }, [active, markTutorialCompleted]);

  return (
    <>
      {children}
      <TutorialOverlay />
    </>
  );
}

/**
 * Wrapper que combina o TutorialProvider + TutorialInitializer + overlay
 * Use este componente no layout raiz do dashboard
 */
export function TutorialProviderWithInitializer({ children }: { children: React.ReactNode }) {
  return (
    <TutorialProvider>
      <TutorialInitializer>{children}</TutorialInitializer>
    </TutorialProvider>
  );
}
