import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Deal, Stage } from '@shared/types';
export type { Deal, Stage };
export type Column = Stage;
interface PipelineState {
  deals: Deal[];
  columns: Column[];
  // Actions
  setDeals: (deals: Deal[]) => void;
  setColumns: (columns: Column[]) => void;
  addDeal: (deal: Deal) => void;
  moveDeal: (dealId: string, targetStageId: string) => void;
  deleteDeal: (dealId: string) => void;
}
const INITIAL_COLUMNS: Column[] = [
  { id: 'lead-in', title: 'Lead In', order: 0 },
  { id: 'contact-made', title: 'Contact Made', order: 1 },
  { id: 'demo-scheduled', title: 'Demo Scheduled', order: 2 },
  { id: 'proposal-sent', title: 'Proposal Sent', order: 3 },
  { id: 'negotiation', title: 'Negotiation', order: 4 },
];
export const useStore = create<PipelineState>()(
  persist(
    (set) => ({
      deals: [],
      columns: INITIAL_COLUMNS,
      setDeals: (deals) => set({ deals }),
      setColumns: (columns) => set({ columns }),
      addDeal: (deal) => set((state) => ({
        deals: [...state.deals, deal]
      })),
      moveDeal: (dealId, targetStageId) => set((state) => ({
        deals: state.deals.map((d) =>
          d.id === dealId ? { ...d, stageId: targetStageId, updatedAt: Date.now() } : d
        )
      })),
      deleteDeal: (dealId) => set((state) => ({
        deals: state.deals.filter((d) => d.id !== dealId)
      })),
    }),
    { 
      name: 'pipestream-storage',
      // Ensure we only persist data, not actions if they were complex
      partialize: (state) => ({ deals: state.deals, columns: state.columns }),
    }
  )
);
/**
 * HIGH-PERFORMANCE SELECTORS
 * These follow the s => s.primitive pattern to minimize re-renders.
 */
export const useDeals = () => useStore((s) => s.deals);
export const useColumns = () => useStore((s) => s.columns);
export const useDealsCount = () => useStore((s) => s.deals.length);
export const usePipelineValue = () => useStore((s) => s.deals.reduce((acc, d) => acc + d.value, 0));
// Actions
export const useAddDeal = () => useStore((s) => s.addDeal);
export const useMoveDeal = () => useStore((s) => s.moveDeal);
export const useDeleteDeal = () => useStore((s) => s.deleteDeal);
export const useSetDeals = () => useStore((s) => s.setDeals);