import { useRef, useState, type ReactNode } from 'react';
import { Text, View, StyleSheet, Pressable, ScrollView } from 'react-native';
import { A11yView } from 'react-native-a11y-nitro';
import { callback } from 'react-native-nitro-modules';

const RENDER_DELAY = 600;

// --- Layout helpers ---

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{title}</Text>
        <Text style={styles.sectionDescription}>{description}</Text>
      </View>
      {children}
    </View>
  );
}

// --- 1. Default behavior — Checkbox ---

type CheckedState = boolean | 'mixed';

function CheckboxIndicator({ checked }: { checked: CheckedState }) {
  const isChecked = checked === true;
  const isMixed = checked === 'mixed';
  return (
    <View
      style={[
        styles.checkBox,
        isChecked && styles.checkBoxActive,
        isMixed && styles.checkBoxMixed,
      ]}
    >
      {isChecked && <Text style={styles.checkMark}>✓</Text>}
      {isMixed && <View style={styles.checkMixedDash} />}
    </View>
  );
}

function Checkbox({ label }: { label: string }) {
  const [checked, setChecked] = useState(false);
  const checkedRef = useRef(false);

  const toggle = () => {
    const next = !checkedRef.current;
    checkedRef.current = next;
    setTimeout(() => setChecked(next), RENDER_DELAY);
  };

  return (
    <Pressable
      accessible
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked }}
      onPress={toggle}
      style={styles.itemRow}
    >
      <CheckboxIndicator checked={checked} />
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

// --- 1. Default behavior — Mixed state ---

const FILES = ['Music', 'Pictures'];

function SelectAllGroup() {
  const [items, setItems] = useState([false, false]);
  const itemsRef = useRef([false, false]);

  const toggleItem = (index: number) => {
    const next = [...itemsRef.current];
    next[index] = !next[index];
    itemsRef.current = next;
    setTimeout(() => setItems([...next]), RENDER_DELAY);
  };

  const toggleAll = () => {
    const allChecked = itemsRef.current.every(Boolean);
    const next = itemsRef.current.map(() => !allChecked);
    itemsRef.current = next;
    setTimeout(() => setItems([...next]), RENDER_DELAY);
  };

  const allChecked = items.every(Boolean);
  const someChecked = items.some(Boolean);
  const parentState: CheckedState = allChecked
    ? true
    : someChecked
    ? 'mixed'
    : false;

  return (
    <>
      <Pressable
        accessible
        accessibilityRole="checkbox"
        accessibilityLabel="Select all"
        accessibilityState={{ checked: parentState }}
        onPress={toggleAll}
        style={styles.itemRow}
      >
        <CheckboxIndicator checked={parentState} />
        <Text style={styles.label}>Select all</Text>
      </Pressable>
      {FILES.map((label, index) => (
        <Pressable
          key={label}
          accessible
          accessibilityRole="checkbox"
          accessibilityLabel={label}
          accessibilityState={{ checked: items[index] ?? false }}
          onPress={() => toggleItem(index)}
          style={styles.itemRowIndented}
        >
          <CheckboxIndicator checked={items[index] ?? false} />
          <Text style={styles.label}>{label}</Text>
        </Pressable>
      ))}
    </>
  );
}

// --- 1. Default behavior — Radio ---

const RADIO_OPTIONS = ['Apple', 'Banana', 'Cherry'];

function RadioGroup() {
  const [selected, setSelected] = useState(0);

  const pick = (index: number) =>
    setTimeout(() => setSelected(index), RENDER_DELAY);

  return (
    <>
      {RADIO_OPTIONS.map((label, index) => (
        <Pressable
          key={label}
          accessible
          accessibilityRole="radio"
          accessibilityLabel={label}
          accessibilityState={{ checked: selected === index }}
          onPress={() => pick(index)}
          style={styles.itemRow}
        >
          <View
            style={[
              styles.radioRing,
              selected === index && styles.radioRingActive,
            ]}
          >
            {selected === index && <View style={styles.radioDot} />}
          </View>
          <Text style={styles.label}>{label}</Text>
        </Pressable>
      ))}
    </>
  );
}

// --- 2. accessibilityStateHandler — Async button ---

type Phase = 'idle' | 'busy' | 'disabled';

function AsyncButton() {
  const [phase, setPhase] = useState<Phase>('idle');
  const phaseRef = useRef<Phase>('idle');

  const run = () => {
    if (phaseRef.current !== 'idle') return;
    phaseRef.current = 'busy';
    setPhase('busy');
    setTimeout(() => {
      phaseRef.current = 'disabled';
      setPhase('disabled');
    }, 1500);
  };

  const reset = () => {
    phaseRef.current = 'idle';
    setPhase('idle');
  };

  return (
    <View style={styles.cardRow}>
      <A11yView
        accessibilityStateHandler={callback((_reason, state) => ({
          ...state,
          busy: true,
        }))}
      >
        <Pressable
          accessible
          accessibilityRole="button"
          accessibilityLabel="Submit"
          accessibilityState={{
            busy: phase === 'busy',
            disabled: phase === 'disabled',
          }}
          disabled={phase !== 'idle'}
          onPress={run}
          style={[styles.btn, phase !== 'idle' && styles.btnDisabled]}
        >
          <Text style={styles.btnText}>
            {phase === 'busy' ? '…' : phase === 'disabled' ? '✓' : 'Go'}
          </Text>
        </Pressable>
      </A11yView>

      {phase !== 'idle' && (
        <Pressable onPress={reset} accessible={false}>
          <Text style={styles.resetText}>Reset</Text>
        </Pressable>
      )}
    </View>
  );
}

// --- 3. accessibilityValueHandler — Adjustable ---

const MIN = 0;
const MAX = 100;
const STEP = 10;

function Volume() {
  const [value, setValue] = useState(50);
  const ref = useRef(50);

  const change = (next: number) => {
    ref.current = next;
    setTimeout(() => setValue(next), RENDER_DELAY);
  };

  return (
    <A11yView
      accessibilityValueHandler={callback((reason: string) => {
        if (reason === 'increment')
          return `${Math.min(ref.current + STEP, MAX)}%`;
        if (reason === 'decrement')
          return `${Math.max(ref.current - STEP, MIN)}%`;
        return `${ref.current}%`;
      })}
      accessibilityStateHandler={callback((reason: string, state) => {
        const next =
          reason === 'increment'
            ? Math.min(ref.current + STEP, MAX)
            : Math.max(ref.current - STEP, MIN);
        return { ...state, disabled: next <= MIN || next >= MAX };
      })}
    >
      <Pressable
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel="Volume"
        accessibilityValue={{
          min: MIN,
          max: MAX,
          now: value,
          text: `${value}%`,
        }}
        onPress={() => change(Math.min(ref.current + STEP, MAX))}
        onAccessibilityAction={(e) => {
          if (e.nativeEvent.actionName === 'increment')
            change(Math.min(ref.current + STEP, MAX));
          else if (e.nativeEvent.actionName === 'decrement')
            change(Math.max(ref.current - STEP, MIN));
        }}
        style={styles.cardRow}
      >
        <Text style={styles.valueText}>{value}%</Text>
      </Pressable>
    </A11yView>
  );
}

// --- App ---

export default function App() {
  return (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={styles.container}
    >
      <View style={styles.banner}>
        <Text style={styles.bannerTitle}>react-native-a11y-nitro demo</Text>
        <Text style={styles.bannerBody}>
          All state updates are delayed by {RENDER_DELAY}ms to simulate a slow
          React render. VoiceOver still announces the correct value immediately
          — no stale reads.
        </Text>
      </View>

      <Section
        title="Default behavior"
        description="No A11yView needed. Optimistic state applies automatically to all accessible elements — VoiceOver reads the predicted checked state before React re-renders."
      >
        <Text style={styles.groupLabel}>Checkbox</Text>
        <View style={styles.card}>
          <Checkbox label="Enable notifications" />
          <Checkbox label="Dark mode" />
        </View>
        <Text style={[styles.groupLabel, styles.groupLabelGap]}>
          Mixed state
        </Text>
        <View style={styles.card}>
          <SelectAllGroup />
        </View>
        <Text style={[styles.groupLabel, styles.groupLabelGap]}>Radio</Text>
        <View style={styles.card}>
          <RadioGroup />
        </View>
      </Section>

      <Section
        title="accessibilityStateHandler"
        description="Use A11yView to provide a custom predicted state. Here the button immediately announces as busy on activation, before the async work starts."
      >
        <View style={styles.card}>
          <AsyncButton />
        </View>
      </Section>

      <Section
        title="accessibilityValueHandler"
        description="For adjustable controls, provide both handlers. The value text and disabled state are predicted instantly on swipe — no waiting for the render."
      >
        <View style={styles.card}>
          <Volume />
        </View>
      </Section>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    backgroundColor: '#f2f2f7',
  },
  container: {
    padding: 20,
    paddingTop: 60,
    paddingBottom: 40,
    gap: 32,
  },
  banner: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#d1d1d6',
    padding: 16,
    gap: 6,
  },
  bannerTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111',
  },
  bannerBody: {
    fontSize: 13,
    color: '#555',
    lineHeight: 18,
  },
  section: {
    gap: 8,
  },
  sectionHeader: {
    gap: 3,
    paddingHorizontal: 4,
    paddingBottom: 2,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#111',
  },
  sectionDescription: {
    fontSize: 13,
    color: '#6e6e73',
    lineHeight: 18,
  },
  groupLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#8e8e93',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    paddingHorizontal: 4,
  },
  groupLabelGap: {
    marginTop: 8,
  },
  card: {
    backgroundColor: '#e5e5ea',
    borderRadius: 12,
    overflow: 'hidden',
    gap: StyleSheet.hairlineWidth,
  },
  cardRow: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  itemRow: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  itemRowIndented: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    paddingLeft: 52,
  },
  label: {
    fontSize: 17,
    color: '#111',
  },
  checkBox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#c7c7cc',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBoxActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  checkBoxMixed: {
    backgroundColor: '#8e8e93',
    borderColor: '#8e8e93',
  },
  checkMark: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  checkMixedDash: {
    width: 12,
    height: 2,
    borderRadius: 1,
    backgroundColor: '#fff',
  },
  radioRing: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#c7c7cc',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioRingActive: {
    borderColor: '#007AFF',
  },
  radioDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#007AFF',
  },
  btn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#007AFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnDisabled: {
    backgroundColor: '#c7c7cc',
  },
  btnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 20,
  },
  resetText: {
    color: '#007AFF',
    fontSize: 17,
  },
  valueText: {
    fontSize: 32,
    fontWeight: '600',
    color: '#111',
  },
});
