export type Castle = {
  id: string
  name: string
  slug: string
  coordinates: { lat: number; lng: number }
  region: Region
  district: string
  period: HistoricalPeriod
  description: string
  curiosities: string[]
  images: string[]
  difficulty: 'fácil' | 'moderado' | 'difícil'
  visitDuration: number        // minutos estimados
  accessibility: boolean
  website?: string
  openingHours: {
    monday?: OpeningHour
    tuesday?: OpeningHour
    wednesday?: OpeningHour
    thursday?: OpeningHour
    friday?: OpeningHour
    saturday?: OpeningHour
    sunday?: OpeningHour
  }
  conservationState: ConservationState
}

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

type OpeningHour = {
  open: string    // ex: "09:00"
  close: string   // ex: "18:00"
} | 'closed'

enum ConservationState {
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

export type PlayerTitle =
  | 'Peregrino'
  | 'Escudeiro'
  | 'Cavaleiro'
  | 'Barão'
  | 'Conde'
  | 'Duque'
  | 'Rei';

export type Player = {
  name: string;
  level: number;
  xp: number;
  title: PlayerTitle;
};
