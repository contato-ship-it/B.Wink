export const isIOS = (() => {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  const iOSDevice = /iPad|iPhone|iPod/.test(ua);
  const iPadOS = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  return iOSDevice || iPadOS;
})();

export const isStandalone = (() => {
  if (typeof window === 'undefined') return false;
  const nav = navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia?.('(display-mode: standalone)').matches === true ||
    nav.standalone === true
  );
})();

export async function requestWakeLock(): Promise<WakeLockSentinel | null> {
  try {
    const lock = await navigator.wakeLock?.request('screen');
    return lock ?? null;
  } catch {
    return null;
  }
}
