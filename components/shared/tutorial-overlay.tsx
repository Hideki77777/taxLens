"use client";

import React, { useEffect, useState } from "react";
import { useTutorialStore } from "@/lib/tutorial-store";
import { Button } from "@/components/ui/button";
import { X, ChevronLeft, ChevronRight } from "lucide-react";

/**
 * Coach mark overlay com spotlight + tooltip posicionado
 */
export function TutorialOverlay() {
  const { active, currentStepIndex, steps, nextStep, prevStep, skipTutorial } =
    useTutorialStore();
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  const currentStep = steps[currentStepIndex];

  useEffect(() => {
    if (!active || !currentStep) return;

    let timeoutId: NodeJS.Timeout | null = null;
    let attempts = 0;
    const maxAttempts = 20;

    const findAndSetTarget = () => {
      const target = document.querySelector(`[data-tutorial-id="${currentStep.targetId}"]`);

      if (target) {
        const rect = target.getBoundingClientRect();
        setTargetRect(rect);

        // Posicionar tooltip baseado na preferência
        const padding = 16;
        let x = 0,
          y = 0;

        switch (currentStep.position) {
          case "right":
            x = rect.right + padding;
            y = rect.top + rect.height / 2 - 60;
            break;
          case "bottom":
            x = rect.left + rect.width / 2 - 150;
            y = rect.bottom + padding;
            break;
          case "left":
            x = rect.left - 300 - padding;
            y = rect.top + rect.height / 2 - 60;
            break;
          case "top":
            x = rect.left + rect.width / 2 - 150;
            y = rect.top - 150 - padding;
            break;
        }

        setTooltipPos({ x, y });
      } else if (attempts < maxAttempts) {
        attempts++;
        timeoutId = setTimeout(findAndSetTarget, 100);
      }
    };

    findAndSetTarget();

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [active, currentStep]);

  const handleNext = () => {
    nextStep();
  };

  if (!active || !currentStep || !targetRect) return null;

  const spotlightPadding = 8;
  const spotlightRect = {
    top: targetRect.top - spotlightPadding,
    left: targetRect.left - spotlightPadding,
    right: targetRect.right + spotlightPadding,
    bottom: targetRect.bottom + spotlightPadding,
  };

  return (
    <>
      {/* Overlay escuro com spotlight */}
      <div
        className="fixed inset-0 z-40 bg-black/60 pointer-events-none"
        style={{
          clipPath: `polygon(
            0% 0%,
            0% 100%,
            100% 100%,
            100% 0%,
            0% 0%,
            ${spotlightRect.left}px ${spotlightRect.top}px,
            ${spotlightRect.right}px ${spotlightRect.top}px,
            ${spotlightRect.right}px ${spotlightRect.bottom}px,
            ${spotlightRect.left}px ${spotlightRect.bottom}px,
            ${spotlightRect.left}px ${spotlightRect.top}px
          )`,
        }}
      />

      {/* Highlight do elemento alvo */}
      <div
        className="fixed z-41 border-2 border-blue-400 rounded-lg pointer-events-none"
        style={{
          top: `${spotlightRect.top}px`,
          left: `${spotlightRect.left}px`,
          width: `${spotlightRect.right - spotlightRect.left}px`,
          height: `${spotlightRect.bottom - spotlightRect.top}px`,
          boxShadow: "0 0 0 3px rgba(59, 130, 246, 0.3), inset 0 0 0 1px rgba(59, 130, 246, 0.5)",
        }}
      />

      {/* Tooltip com instruções */}
      <div
        className="fixed z-50 bg-slate-900 text-white rounded-lg shadow-2xl p-4 max-w-xs border border-slate-700"
        style={{
          left: `${Math.max(16, tooltipPos.x)}px`,
          top: `${Math.max(16, tooltipPos.y)}px`,
          maxWidth: "300px",
        }}
      >
        {/* Header com close */}
        <div className="flex items-start justify-between gap-2 mb-2">
          <div>
            <h3 className="font-semibold text-sm">{currentStep.title}</h3>
          </div>
          <button
            onClick={skipTutorial}
            className="text-slate-400 hover:text-white transition-colors flex-shrink-0"
            aria-label="Fechar tutorial"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Descrição */}
        <p className="text-xs text-slate-300 mb-4 leading-relaxed">{currentStep.description}</p>

        {/* Footer com controles */}
        <div className="flex items-center justify-between gap-2">
          <div className="text-xs text-slate-400">
            {currentStepIndex + 1} de {steps.length}
          </div>

          <div className="flex gap-2">
            {currentStepIndex > 0 && (
              <Button
                onClick={prevStep}
                variant="ghost"
                size="sm"
                className="h-8 gap-1 text-xs"
              >
                <ChevronLeft className="h-3 w-3" /> Voltar
              </Button>
            )}

            <Button
              onClick={handleNext}
              variant="default"
              size="sm"
              className="h-8 gap-1 text-xs"
            >
              {currentStepIndex === steps.length - 1 ? "Concluir" : "Próximo"}
              {currentStepIndex < steps.length - 1 && <ChevronRight className="h-3 w-3" />}
            </Button>
          </div>
        </div>

        {/* Seta apontando para o elemento */}
        <div
          className="absolute w-3 h-3 bg-slate-900 border border-slate-700 transform rotate-45"
          style={{
            [currentStep.position === "right" ? "left" : currentStep.position === "left" ? "right" : "top"]:
              currentStep.position === "bottom" ? "-6px" : "-6px",
            [currentStep.position === "top" || currentStep.position === "bottom" ? "left" : "top"]:
              currentStep.position === "top" || currentStep.position === "bottom" ? "50%" : "50%",
            transform:
              currentStep.position === "top"
                ? "translateX(-50%) rotate(45deg)"
                : currentStep.position === "bottom"
                  ? "translateX(-50%) rotate(45deg)"
                  : currentStep.position === "left"
                    ? "translateY(-50%) rotate(45deg)"
                    : "translateY(-50%) rotate(45deg)",
          }}
        />
      </div>
    </>
  );
}
