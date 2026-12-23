import { describe, expect, it } from 'vitest';
import {
  DESKTOP_PANEL_WIDTH_PX,
  PHONE_BREAKPOINT_PX,
  getPanPadding,
  isPhoneWidth,
} from './detailLayout';

describe('detailLayout', () => {
  it('uses a 768 px phone breakpoint and a 400 px desktop panel', () => {
    expect(PHONE_BREAKPOINT_PX).toBe(768);
    expect(DESKTOP_PANEL_WIDTH_PX).toBe(400);
  });

  it('treats widths below 768 px as phone and 768 px and above as desktop', () => {
    expect(isPhoneWidth(767)).toBe(true);
    expect(isPhoneWidth(768)).toBe(false);
  });

  it('pans the map by the panel width on desktop and not at all on phone', () => {
    expect(getPanPadding(false)).toEqual({ paddingBottomRight: [400, 0] });
    expect(getPanPadding(true)).toBeNull();
  });
});
