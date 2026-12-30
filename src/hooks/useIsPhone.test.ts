import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import { useIsPhone } from './useIsPhone';

const Probe = () => createElement('span', null, useIsPhone() ? 'phone' : 'desktop');

const stubMatchMedia = (matches: boolean) => {
  vi.stubGlobal('window', {
    matchMedia: () => ({
      matches,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }),
  });
};

describe('useIsPhone', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('reports phone when the phone media query matches', () => {
    stubMatchMedia(true);
    expect(renderToStaticMarkup(createElement(Probe))).toContain('phone');
  });

  it('reports desktop when the phone media query does not match', () => {
    stubMatchMedia(false);
    expect(renderToStaticMarkup(createElement(Probe))).toContain('desktop');
  });

  it('reports desktop when there is no window', () => {
    expect(renderToStaticMarkup(createElement(Probe))).toContain('desktop');
  });
});
