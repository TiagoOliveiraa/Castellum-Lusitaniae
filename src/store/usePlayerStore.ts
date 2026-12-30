import { create } from 'zustand';
import type { Player } from './types';
import { PlayerTitle } from './types';
import { persist } from 'zustand/middleware';

const XP_PER_LEVEL = 100;

function titleForLevel(level: number): PlayerTitle {
  if (level >= 51) return PlayerTitle.Rei;
  if (level >= 41) return PlayerTitle.Duque;
  if (level >= 31) return PlayerTitle.Conde;
  if (level >= 21) return PlayerTitle.Barão;
  if (level >= 11) return PlayerTitle.Cavaleiro;
  if (level >= 6) return PlayerTitle.Escudeiro;
  return PlayerTitle.Peregrino;
}

type PlayerStore = {
  player: Player;
  addXP: (amount: number) => void;
  setName: (name: string) => void;
};

export const usePlayerStore = create<PlayerStore>()(
  persist(
    (set) => ({
      player: {
        id: crypto.randomUUID(),
        name: 'Cruzado',
        level: 1,
        xp: 0,
        title: PlayerTitle.Peregrino,
        createdAt: new Date().toISOString(),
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
    }),
    {
      name: 'castellum-player',
    }
  )
);
