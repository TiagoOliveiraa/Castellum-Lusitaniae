import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Visit, VisitMethod } from './types';

type VisitStore = {
  visited: Visit[];
  visit: (castleId: string, method: VisitMethod) => void;
  hasVisited: (castleId: string) => boolean;
};

export const useVisitStore = create<VisitStore>()(
  persist(
    (set, get) => ({
      visited: [],
      visit: (castleId, method) => {
        if (get().hasVisited(castleId)) return;
        set((state) => ({
          visited: [...state.visited, { castleId, method, timestamp: Date.now() }],
        }));
      },
      hasVisited: (castleId) => get().visited.some((v) => v.castleId === castleId),
    }),
    {
      name: 'castellum-visits',
    }
  )
);
