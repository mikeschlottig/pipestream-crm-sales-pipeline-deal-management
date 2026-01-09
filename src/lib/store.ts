import { create } from 'zustand';
import { persist } from 'zustand/middleware';
export interface Deal {
  id: string;
  title: string;
  value: number;
  company: string;
  stageId: string;
  updatedAt: number;
}
export interface Column {
  id: string;
  title: string;
  order: number;
}
interface PipelineState {
  deals: Deal[];
  columns: Column[];
  addDeal: (deal: Omit<Deal, 'id' | 'updatedAt'>) => void;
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
const MOCK_DEALS: Deal[] = [
  { id: '1', title: 'Enterprise CRM Setup', value: 12000, company: 'Acme Corp', stageId: 'lead-in', updatedAt: Date.now() },
  { id: '2', title: 'Annual Licensing', value: 4500, company: 'Globex', stageId: 'contact-made', updatedAt: Date.now() },
  { id: '3', title: 'Cloud Migration', value: 8900, company: 'Soylent Corp', stageId: 'demo-scheduled', updatedAt: Date.now() },
];
export const useStore = create<PipelineState>()(
  persist(
    (set) => ({
      deals: MOCK_DEALS,
      columns: INITIAL_COLUMNS,
      addDeal: (dealData) => set((state) => ({
        deals: [
          ...state.deals,
          {
            ...dealData,
            id: Math.random().toString(36).substring(7),
            updatedAt: Date.now(),
          }
        ]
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
    { name: 'pipestream-storage' }
  )
);