import { useSyncExternalStore } from 'react';

/** False during static web render; true on device and hydrated web clients. */
export function useIsClient(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}