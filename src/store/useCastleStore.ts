import { create } from 'zustand';
import castlesData from '../data/castles.json';
import type { Castle } from './types';

type CastleStore = {
  castles: Castle[];
  setCastles: (castles: Castle[]) => void;
};

export const useCastleStore = create<CastleStore>((set) => ({
  castles: castlesData as Castle[],
  setCastles: (castles) => set({ castles }),
}));
