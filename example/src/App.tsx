import { useRef, useState, type ReactNode } from 'react';
import { Text, View, StyleSheet, Pressable, ScrollView } from 'react-native';
import { A11yView } from 'react-native-a11y-nitro';
import { callback } from 'react-native-nitro-modules';

// --- Section ---

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

// --- Volume (adjustable) ---

const MIN = 0;
const MAX = 100;
const STEP = 10;
const RENDER_DELAY = 600;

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
      <View style={styles.row}>
        <Pressable
          onPress={() => change(Math.max(ref.current - STEP, MIN))}
          disabled={value <= MIN}
          style={[styles.btn, value <= MIN && styles.btnDisabled]}
          accessible={false}
        >
          <Text style={styles.btnText}>−</Text>
        </Pressable>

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
          onAccessibilityAction={(e) => {
            if (e.nativeEvent.actionName === 'increment')
              change(Math.min(ref.current + STEP, MAX));
            else if (e.nativeEvent.actionName === 'decrement')
              change(Math.max(ref.current - STEP, MIN));
          }}
          style={styles.valueContainer}
        >
          <Text style={styles.valueText}>{value}%</Text>
        </Pressable>

        <Pressable
          onPress={() => change(Math.min(ref.current + STEP, MAX))}
          disabled={value >= MAX}
          style={[styles.btn, value >= MAX && styles.btnDisabled]}
          accessible={false}
        >
          <Text style={styles.btnText}>+</Text>
        </Pressable>
      </View>
    </A11yView>
  );
}

// --- Checkbox ---

function Checkbox({ label }: { label: string }) {
  const [checked, setChecked] = useState(false);
  const checkedRef = useRef(false);

  const toggle = () => {
    const next = !checkedRef.current;
    checkedRef.current = next;
    setTimeout(() => setChecked(next), RENDER_DELAY);
  };

  return (
    <A11yView>
      <Pressable
        accessible
        accessibilityRole="checkbox"
        accessibilityLabel={label}
        accessibilityState={{ checked }}
        onPress={toggle}
        style={styles.itemRow}
      >
        <View style={[styles.checkBox, checked && styles.checkBoxActive]}>
          {checked && <Text style={styles.checkMark}>✓</Text>}
        </View>
        <Text style={styles.label}>{label}</Text>
      </Pressable>
    </A11yView>
  );
}

// --- Radio group ---

const RADIO_OPTIONS = ['Apple', 'Banana', 'Cherry'];

function RadioGroup() {
  const [selected, setSelected] = useState(0);

  const pick = (index: number) =>
    setTimeout(() => setSelected(index), RENDER_DELAY);

  return (
    <View>
      {RADIO_OPTIONS.map((label, index) => (
        <A11yView key={label}>
          <Pressable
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
        </A11yView>
      ))}
    </View>
  );
}

// --- Async button (idle → busy → disabled) ---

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
    <View style={styles.row}>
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

// --- App ---

export default function App() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.banner}>
        <Text style={styles.bannerTitle}>Optimistic A11y Demo</Text>
        <Text style={styles.bannerBody}>
          All state updates are intentionally delayed by {RENDER_DELAY}ms to
          simulate a slow React render. VoiceOver still announces the correct
          value on action immediately — no stale reads.
        </Text>
      </View>

      <Section title="Adjustable">
        <Volume />
      </Section>
      <Section title="Checkbox">
        <Checkbox label="Enable notifications" />
        <Checkbox label="Dark mode" />
      </Section>
      <Section title="Radio">
        <RadioGroup />
      </Section>
      <Section title="Button">
        <AsyncButton />
      </Section>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    paddingTop: 80,
    gap: 40,
  },
  section: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#888',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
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
  valueContainer: {
    width: 96,
    alignItems: 'center',
  },
  valueText: {
    fontSize: 32,
    fontWeight: '600',
    color: '#111',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 6,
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
  checkMark: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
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
  resetText: {
    color: '#007AFF',
    fontSize: 17,
  },
  banner: {
    backgroundColor: '#f2f2f7',
    borderRadius: 12,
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
});
