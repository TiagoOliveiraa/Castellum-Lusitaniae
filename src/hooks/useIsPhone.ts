import { useEffect, useState } from 'react';
import { PHONE_BREAKPOINT_PX } from '../utils/detailLayout';

const PHONE_QUERY = `(max-width: ${PHONE_BREAKPOINT_PX - 0.02}px)`;

const readIsPhone = () => typeof window !== 'undefined' && window.matchMedia(PHONE_QUERY).matches;

export const useIsPhone = (): boolean => {
  const [isPhone, setIsPhone] = useState(readIsPhone);

  useEffect(() => {
    const query = window.matchMedia(PHONE_QUERY);
    const update = () => setIsPhone(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  return isPhone;
};
