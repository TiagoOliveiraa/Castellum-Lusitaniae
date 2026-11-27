import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Quest } from './types';

type QuestStore = {
  quests: Quest[];
  addQuest: (quest: Quest) => void;
  completeQuest: (id: string) => void;
  isCompleted: (id: string) => boolean;
};

export const useQuestStore = create<QuestStore>()(
  persist(
    (set, get) => ({
      quests: [],
      addQuest: (quest) =>
        set((state) => ({
          quests: state.quests.some((q) => q.id === quest.id)
            ? state.quests
            : [...state.quests, quest],
        })),
      completeQuest: (id) =>
        set((state) => ({
          quests: state.quests.map((q) =>
            q.id === id && !q.completed
              ? { ...q, completed: true, completedAt: Date.now() }
              : q
          ),
        })),
      isCompleted: (id) => get().quests.some((q) => q.id === id && q.completed),
    }),
    {
      name: 'castellum-quests',
    }
  )
);
