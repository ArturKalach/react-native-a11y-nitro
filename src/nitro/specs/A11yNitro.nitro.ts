import type { HybridObject } from 'react-native-nitro-modules';

export interface A11yNitro
  extends HybridObject<{ ios: 'swift'; android: 'kotlin' }> {
  announce(message: string, queued: boolean): void;
  addVoiceOverStatusListener(
    callback: (isEnabled: boolean) => void
  ): () => void;

  disableOptimisticState(): void;
  enableOptimisticState(): void;
}
