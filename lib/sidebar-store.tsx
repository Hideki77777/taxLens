"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";

interface SidebarContextType {
  isOpen: boolean;
  setOpen: (open: boolean) => void;
  toggle: () => void;
  close: () => void;
}

const SidebarContext = createContext<SidebarContextType | undefined>(undefined);

export function SidebarProvider({ children }: { children: ReactNode }) {
  const [isOpen, setOpen] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    const syncSidebar = (matches: boolean) => setOpen(matches);

    syncSidebar(media.matches);

    const handleChange = (event: MediaQueryListEvent) => syncSidebar(event.matches);
    media.addEventListener("change", handleChange);

    return () => media.removeEventListener("change", handleChange);
  }, []);

  const toggle = () => setOpen((prev) => !prev);
  const close = () => setOpen(false);

  return (
    <SidebarContext.Provider value={{ isOpen, setOpen, toggle, close }}>
      {children}
    </SidebarContext.Provider>
  );
}

export function useSidebarStore() {
  const context = useContext(SidebarContext);
  if (context === undefined) {
    throw new Error("useSidebarStore must be used within SidebarProvider");
  }
  return context;
}
