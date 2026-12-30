import { afterEach, describe, expect, it, vi } from 'vitest';

// Node has no window or localStorage. Zustand persist needs window.localStorage, or it silently
// skips persistence, so an in-memory Storage is exposed as both. Re-import simulates a reload.
const createMemoryStorage = (): Storage => {
  const data = new Map<string, string>();
  return {
    get length() {
      return data.size;
    },
    clear: () => data.clear(),
    getItem: (key) => data.get(key) ?? null,
    key: (index) => Array.from(data.keys())[index] ?? null,
    removeItem: (key) => {
      data.delete(key);
    },
    setItem: (key, value) => {
      data.set(key, String(value));
    },
  };
};

describe('useVisitStore persistence (US2 acceptance scenario 3)', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  it('keeps a visit after the store is recreated (simulated reload)', async () => {
    const storage = createMemoryStorage();
    vi.stubGlobal('window', { localStorage: storage });
    vi.stubGlobal('localStorage', storage);

    const first = await import('./useVisitStore');
    first.useVisitStore.getState().visit('1', 'manual');

    vi.resetModules();
    const second = await import('./useVisitStore');
    await second.useVisitStore.persist.rehydrate();

    expect(second.useVisitStore.getState().hasVisited('1')).toBe(true);
  });
});
