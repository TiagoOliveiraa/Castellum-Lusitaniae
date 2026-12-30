import { create } from 'zustand';

type CastleSelectionStore = {
  castleId: string | null;
  isOpen: boolean;
  select: (castleId: string) => void;
  close: () => void;
};

export const useCastleSelectionStore = create<CastleSelectionStore>((set) => ({
  castleId: null,
  isOpen: false,
  select: (castleId) => set({ castleId, isOpen: true }),
  close: () => set({ isOpen: false }),
}));
