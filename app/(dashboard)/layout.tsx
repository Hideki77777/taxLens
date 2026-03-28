import { Sidebar } from "@/components/shared/sidebar";
import { AIAssistantButton } from "@/components/shared/ai-assistant-button";
import { SimulationStoreWrapper } from "@/components/shared/simulation-store-wrapper";
import { TutorialProviderWithInitializer } from "@/components/shared/tutorial-provider";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <TutorialProviderWithInitializer>
      <SimulationStoreWrapper>
        <div className="flex h-screen overflow-hidden" style={{ background: "rgb(13 15 23)" }}>
          <Sidebar />
          <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
            <main className="flex-1 overflow-y-auto">
              {children}
            </main>
          </div>
          <AIAssistantButton />
        </div>
      </SimulationStoreWrapper>
    </TutorialProviderWithInitializer>
  );
}
