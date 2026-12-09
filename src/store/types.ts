export type Castle = {
  id: string;
  name: string;
  slug: string;
  coordinates: { lat: number; lng: number };
  region: Region;
  district: string;
  period: HistoricalPeriod;
  description: string;
  curiosities: string[];
  images: string[];
  difficulty: 'fácil' | 'moderado' | 'difícil';
  visitDuration: number; // minutos estimados
  accessibility: boolean;
  website?: string;
  openingHours: {
    monday?: OpeningHour;
    tuesday?: OpeningHour;
    wednesday?: OpeningHour;
    thursday?: OpeningHour;
    friday?: OpeningHour;
    saturday?: OpeningHour;
    sunday?: OpeningHour;
  };
  conservationState: ConservationState;
};

export enum HistoricalPeriod {
  Romano = 'Romano',
  Mouro = 'Mouro',
  MedievalAfonsinismo = 'Medieval - Afonsinismo',
  MedievalRecrutas = 'Medieval - Reconquista',
  Manuelino = 'Manuelino',
  Moderno = 'Moderno',
}

export enum Region {
  Norte = 'Norte',
  Centro = 'Centro',
  Lisboa = 'Lisboa',
  Alentejo = 'Alentejo',
  Algarve = 'Algarve',
  Acores = 'Açores',
  Madeira = 'Madeira',
}

type OpeningHour =
  | {
      open: string; // ex: "09:00"
      close: string; // ex: "18:00"
    }
  | 'closed';

export enum ConservationState {
  Ruina = 'Ruína',
  Degradado = 'Degradado',
  Conservado = 'Conservado',
}

export type VisitMethod = 'geo' | 'manual';

export type Visit = {
  castleId: string;
  timestamp: number;
  method: VisitMethod;
};

export enum PlayerTitle{
  Peregrino = 'Peregrino',      // nível 1-5
  Escudeiro = 'Escudeiro',      // nível 6-10
  Cavaleiro = 'Cavaleiro',      // nível 11-20
  Barão = 'Barão',              // nível 21-30
  Conde = 'Conde',              // nível 31-40
  Duque = 'Duque',              // nível 41-50
  Rei = 'Rei',                  // nível 51+
}

export type Player = {
  id: string;
  name: string;
  level: number;
  xp: number;
  title: PlayerTitle;
  createdAt: string;
};

export type Quest = {
  id: string;
  title: string;
  description: string;
  progress: number;
  target: number;
  xpReward: number;
  completed: boolean;
  completedAt?: number;
};

export type Achievement = {
  id: string;
  title: string;
  description: string;
  icon?: string;
  unlockedAt: number;
};
