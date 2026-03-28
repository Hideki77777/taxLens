"use client";

import React, { createContext, useContext, useState } from "react";
import type { TutorialStepConfig } from "@/lib/types";

interface TutorialContextType {
  active: boolean;
  currentStepIndex: number;
  steps: TutorialStepConfig[];
  startTutorial: (steps: TutorialStepConfig[]) => void;
  nextStep: () => void;
  prevStep: () => void;
  endTutorial: () => void;
  skipTutorial: () => void;
}

const TutorialContext = createContext<TutorialContextType | undefined>(undefined);

export function useTutorialStore() {
  const context = useContext(TutorialContext);
  if (!context) {
    throw new Error("useTutorialStore must be used within TutorialProvider");
  }
  return context;
}

export function TutorialProvider({ children }: { children: React.ReactNode }) {
  const [active, setActive] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [steps, setSteps] = useState<TutorialStepConfig[]>([]);

  const startTutorial = (tutorialSteps: TutorialStepConfig[]) => {
    setSteps(tutorialSteps);
    setCurrentStepIndex(0);
    setActive(true);
  };

  const nextStep = () => {
    setCurrentStepIndex((prevIndex) => {
      if (prevIndex < steps.length - 1) {
        return prevIndex + 1;
      } else {
        // Chegou ao final
        setActive(false);
        return prevIndex;
      }
    });
  };

  const prevStep = () => {
    setCurrentStepIndex((prevIndex) => Math.max(0, prevIndex - 1));
  };

  const endTutorial = () => {
    setActive(false);
    // Não reseta currentStepIndex aqui, apenas desativa o tutorial
    // Isso evita que o estado seja resetado enquanto ainda há navegação em andamento
  };

  const skipTutorial = () => {
    endTutorial();
  };

  const value: TutorialContextType = {
    active,
    currentStepIndex,
    steps,
    startTutorial,
    nextStep,
    prevStep,
    endTutorial,
    skipTutorial,
  };

  return <TutorialContext.Provider value={value}>{children}</TutorialContext.Provider>;
}
