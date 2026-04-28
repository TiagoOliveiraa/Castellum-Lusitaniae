import { create } from 'zustand';
import type { Player, PlayerTitle } from './types';

const XP_PER_LEVEL = 100;

const TITLES: PlayerTitle[] = [
  'Peregrino',
  'Escudeiro',
  'Cavaleiro',
  'Barão',
  'Conde',
  'Duque',
  'Rei',
];

function titleForLevel(level: number): PlayerTitle {
  const index = Math.min(level - 1, TITLES.length - 1);
  return TITLES[index];
}

type PlayerStore = {
  player: Player;
  addXP: (amount: number) => void;
  setName: (name: string) => void;
};

export const usePlayerStore = create<PlayerStore>((set) => ({
  player: {
    name: 'Cruzado',
    level: 1,
    xp: 0,
    title: 'Peregrino',
  },
  addXP: (amount) =>
    set((state) => {
      const newXP = state.player.xp + amount;
      const newLevel = Math.floor(newXP / XP_PER_LEVEL) + 1;
      return {
        player: {
          ...state.player,
          xp: newXP,
          level: newLevel,
          title: titleForLevel(newLevel),
        },
      };
    }),
  setName: (name) => set((state) => ({ player: { ...state.player, name } })),
}));
