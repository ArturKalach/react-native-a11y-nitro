import type {
  HybridView,
  HybridViewProps,
  HybridViewMethods,
  Sync,
} from 'react-native-nitro-modules';

export type A11yChecked = 'checked' | 'unchecked' | 'mixed';

export interface A11yState {
  checked?: A11yChecked;
  expanded?: boolean;
  busy?: boolean;
  disabled?: boolean;
  selected?: boolean;
}

export interface A11yViewProps extends HybridViewProps {
  // Focus callbacks
  onScreenReaderFocus?: () => void;
  onScreenReaderBlur?: () => void;
  onKeyboardFocus?: () => void;
  onKeyboardBlur?: () => void;
  focusGroupIdentifier?: string;
  tintColor?: string;

  accessibilityStateHandler?: Sync<
    (reason: string, state: A11yState) => A11yState
  >;
  accessibilityValueHandler?: Sync<(reason: string) => string>;
}

export interface A11yViewMethods extends HybridViewMethods {}
export type A11yViewNitro = HybridView<A11yViewProps, A11yViewMethods>;
