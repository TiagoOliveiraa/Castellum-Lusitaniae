import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Achievement } from './types';

type AchievementStore = {
  achievements: Achievement[];
  unlock: (achievement: Omit<Achievement, 'unlockedAt'>) => void;
  isUnlocked: (id: string) => boolean;
};

export const useAchievementStore = create<AchievementStore>()(
  persist(
    (set, get) => ({
      achievements: [],
      unlock: (achievement) => {
        if (get().isUnlocked(achievement.id)) return;
        set((state) => ({
          achievements: [
            ...state.achievements,
            { ...achievement, unlockedAt: Date.now() },
          ],
        }));
      },
      isUnlocked: (id) => get().achievements.some((a) => a.id === id),
    }),
    {
      name: 'castellum-achievements',
    }
  )
);
