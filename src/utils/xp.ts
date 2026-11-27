import type { Castle } from '../store';
import { HistoricalPeriod } from '../store/types';

const XP_BY_DIFFICULTY: Record<Castle['difficulty'], number> = {
  fácil: 50,
  moderado: 100,
  difícil: 200,
};

const XP_BONUS_BY_PERIOD: Record<HistoricalPeriod, number> = {
  [HistoricalPeriod.Romano]: 75,
  [HistoricalPeriod.Mouro]: 75,
  [HistoricalPeriod.MedievalRecrutas]: 50,
  [HistoricalPeriod.MedievalAfonsinismo]: 50,
  [HistoricalPeriod.Manuelino]: 25,
  [HistoricalPeriod.Moderno]: 10,
};

export const calculateXp = (castle: Castle): number => {
  return XP_BY_DIFFICULTY[castle.difficulty] + XP_BONUS_BY_PERIOD[castle.period];
};
