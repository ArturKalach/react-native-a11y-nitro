import { A11y } from '../nitro/api/a11y';

export const A11yConfig = {
  enableOptimisticState: () => A11y.enableOptimisticState(),
  disableOptimisticState: () => A11y.disableOptimisticState(),
};
