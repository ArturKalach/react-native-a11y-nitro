import type React from 'react';
import { A11yNitroView } from '../../nitro/components';

type BaseProps = React.ComponentProps<typeof A11yNitroView>;

export type A11yViewProps = Omit<BaseProps, 'isOptimisticEnabled'> & {
  isOptimisticEnabled?: boolean;
};

export const A11yView = (props: A11yViewProps) => (
  <A11yNitroView
    {...props}
    isOptimisticEnabled={props.isOptimisticEnabled ?? true}
  />
);
