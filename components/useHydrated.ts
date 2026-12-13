import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};
const client = () => true;
const server = () => false;

// The static export paints before React loads. Don't accept input until
// handlers are attached, or flash a disabled state on client navigation.
export function useHydrated() {
  return useSyncExternalStore(subscribe, client, server);
}
