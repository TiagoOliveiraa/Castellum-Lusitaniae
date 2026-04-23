export type Castle = {
  id: string;
  name: string;
  region: string;
  lat: number;
  lng: number;
};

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
