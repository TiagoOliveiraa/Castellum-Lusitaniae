export const PHONE_BREAKPOINT_PX = 768;
export const DESKTOP_PANEL_WIDTH_PX = 400;

export const isPhoneWidth = (width: number): boolean => width < PHONE_BREAKPOINT_PX;

export const getPanPadding = (isPhone: boolean): { paddingBottomRight: [number, number] } | null =>
  isPhone ? null : { paddingBottomRight: [DESKTOP_PANEL_WIDTH_PX, 0] };
