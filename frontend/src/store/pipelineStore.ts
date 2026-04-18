import { create } from "zustand";
import type { GenerateResponse, Campaign } from "@/types";

interface PipelineState {
  currentGeneration: GenerateResponse | null;
  activeCampaign: Campaign | null;
  sidebarCollapsed: boolean;
  setCurrentGeneration: (gen: GenerateResponse | null) => void;
  setActiveCampaign: (campaign: Campaign | null) => void;
  toggleSidebar: () => void;
  updateNewsletterInGeneration: (
    newsletterId: string,
    updates: { subject?: string; body?: string }
  ) => void;
}

export const usePipelineStore = create<PipelineState>((set) => ({
  currentGeneration: null,
  activeCampaign: null,
  sidebarCollapsed: false,

  setCurrentGeneration: (gen) => set({ currentGeneration: gen }),
  setActiveCampaign: (campaign) => set({ activeCampaign: campaign }),
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),

  updateNewsletterInGeneration: (newsletterId, updates) =>
    set((state) => {
      if (!state.currentGeneration) return state;
      return {
        currentGeneration: {
          ...state.currentGeneration,
          newsletters: state.currentGeneration.newsletters.map((nl) =>
            nl.id === newsletterId ? { ...nl, ...updates } : nl
          ),
        },
      };
    }),
}));
