import conservadoVisitado from '../assets/marker-conservado-visitado.svg';
import conservadoNearby from '../assets/marker-conservado-nearby.svg';
import conservadoNaoVisitado from '../assets/marker-conservado-nao-visitado.svg';
import degradadoVisitado from '../assets/marker-degradado-visitado.svg';
import degradadoNearby from '../assets/marker-degradado-nearby.svg';
import degradadoNaoVisitado from '../assets/marker-degradado-nao-visitado.svg';
import ruinasVisitado from '../assets/marker-ruinas-visitado.svg';
import ruinasNearby from '../assets/marker-ruinas-nearby.svg';
import ruinasNaoVisitado from '../assets/marker-ruinas-nao-visitado.svg';

export type ConservationKey = 'conservado' | 'degradado' | 'ruinas';
export type VisitState = 'visitado' | 'nearby' | 'nao-visitado';

export const MARKER_ARTWORK: Record<ConservationKey, Record<VisitState, string>> = {
  conservado: {
    visitado: conservadoVisitado,
    nearby: conservadoNearby,
    'nao-visitado': conservadoNaoVisitado,
  },
  degradado: {
    visitado: degradadoVisitado,
    nearby: degradadoNearby,
    'nao-visitado': degradadoNaoVisitado,
  },
  ruinas: {
    visitado: ruinasVisitado,
    nearby: ruinasNearby,
    'nao-visitado': ruinasNaoVisitado,
  },
};
