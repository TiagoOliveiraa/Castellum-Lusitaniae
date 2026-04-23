import { create } from 'zustand';
import type { Castle } from './types';

type CastleStore = {
  castles: Castle[];
  setCastles: (castles: Castle[]) => void;
};

export const useCastleStore = create<CastleStore>((set) => ({
  castles: [],
  setCastles: (castles) => set({ castles }),
}));
