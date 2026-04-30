import { NitroModules } from 'react-native-nitro-modules';
import type { A11yNitro } from '../specs/A11yNitro.nitro';

const A11yNitroHybridObject =
  NitroModules.createHybridObject<A11yNitro>('A11yNitro');

function announce(message: string, queued?: boolean): void {
  A11yNitroHybridObject.announce(message, Boolean(queued));
}

function addVoiceOverStatusListener(
  callback: (isEnabled: boolean) => void
): () => void {
  return A11yNitroHybridObject.addVoiceOverStatusListener(callback);
}

function enableOptimisticState(): void {
  A11yNitroHybridObject.enableOptimisticState();
}

function disableOptimisticState(): void {
  A11yNitroHybridObject.disableOptimisticState();
}

export const A11y = {
  announce,
  addVoiceOverStatusListener,
  enableOptimisticState,
  disableOptimisticState,
};
