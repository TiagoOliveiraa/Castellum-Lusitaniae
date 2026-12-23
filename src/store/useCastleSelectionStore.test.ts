import { beforeEach, describe, expect, it } from 'vitest';
import { useCastleSelectionStore } from './useCastleSelectionStore';

describe('useCastleSelectionStore', () => {
  beforeEach(() => {
    useCastleSelectionStore.setState({ castleId: null, isOpen: false });
  });

  it('starts with no castle selected and the panel closed', () => {
    const state = useCastleSelectionStore.getState();
    expect(state.castleId).toBeNull();
    expect(state.isOpen).toBe(false);
  });

  it('select opens the panel for that castle', () => {
    useCastleSelectionStore.getState().select('2');
    const state = useCastleSelectionStore.getState();
    expect(state.castleId).toBe('2');
    expect(state.isOpen).toBe(true);
  });

  it('close hides the panel but keeps the castle', () => {
    useCastleSelectionStore.getState().select('2');
    useCastleSelectionStore.getState().close();
    const state = useCastleSelectionStore.getState();
    expect(state.isOpen).toBe(false);
    expect(state.castleId).toBe('2');
  });

  it('select while open switches castle and keeps the panel open', () => {
    useCastleSelectionStore.getState().select('2');
    useCastleSelectionStore.getState().select('3');
    const state = useCastleSelectionStore.getState();
    expect(state.castleId).toBe('3');
    expect(state.isOpen).toBe(true);
  });
});
