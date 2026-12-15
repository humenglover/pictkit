import { useEffect, useRef } from "react";

/**
 * Leading + trailing throttled effect.
 * Unlike debounce (which stalls forever while a user drags a slider),
 * this fires immediately when idle, then at most once per `intervalMs`
 * during continuous dragging, and guarantees one final trailing run on release.
 */
export function useThrottledEffect(
  callback: () => void,
  deps: readonly unknown[],
  intervalMs: number
) {
  const cbRef = useRef(callback);
  cbRef.current = callback;

  const lastRunRef = useRef(0);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const now = performance.now();
    const elapsed = now - lastRunRef.current;

    if (elapsed >= intervalMs) {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      lastRunRef.current = now;
      cbRef.current();
    } else {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        lastRunRef.current = performance.now();
        cbRef.current();
      }, intervalMs - elapsed);
    }

    return () => {
      // Only clear pending trailing timer on unmount; let leading/trailing cycle complete across rapid dep changes
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, []);
}
