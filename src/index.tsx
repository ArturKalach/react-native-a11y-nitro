import { NitroModules } from 'react-native-nitro-modules';
import type { A11yNitro } from './A11yNitro.nitro';

const A11yNitroHybridObject =
  NitroModules.createHybridObject<A11yNitro>('A11yNitro');

export function multiply(a: number, b: number): number {
  return A11yNitroHybridObject.multiply(a, b);
}
