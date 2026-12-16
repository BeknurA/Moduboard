import { useCallback, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useAppDispatch } from '@/shared/lib/store';
import { analyticsSelectors, loadSummary } from './analyticsSlice';

export function useSummary() {
  const dispatch = useAppDispatch();
  const summary = useSelector(analyticsSelectors.selectSummary);
  const load = useSelector(analyticsSelectors.selectLoad);
  const reload = useCallback(() => void dispatch(loadSummary()), [dispatch]);
  useEffect(reload, [reload]);
  return { summary, load, reload };
}
