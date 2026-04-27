import { getHostComponent } from 'react-native-nitro-modules';
import type { A11yViewProps, A11yViewMethods } from '../specs/A11yView.nitro';

export type { A11yState, A11yChecked } from '../specs/A11yView.nitro';

const A11yViewConfig = require('../../../nitrogen/generated/shared/json/A11yViewNitroConfig.json');

export const A11yNitroView = getHostComponent<A11yViewProps, A11yViewMethods>(
  'A11yViewNitro',
  () => A11yViewConfig
);
