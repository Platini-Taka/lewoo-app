import { useRef, useState, type ComponentRef } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { colors, fontFamily, radius, spacing } from '@/shared/theme';

import { AppText } from './AppText';
import { useRevealFocusedInput } from './FormScreen';

export interface CodeInputProps {
  value: string;
  onChange: (code: string) => void;
  length: number;
  /** Screen-reader name, e.g. "6-digit code". */
  accessibilityLabel: string;
  hasError?: boolean;
  editable?: boolean;
  autoFocus?: boolean;
  onSubmit?: () => void;
}

/**
 * One box per digit. A single hidden input underneath receives the keyboard,
 * so typing moves to the next box by itself and a pasted or SMS-filled code fills every box.
 */
export function CodeInput({
  value,
  onChange,
  length,
  accessibilityLabel,
  hasError = false,
  editable = true,
  autoFocus = false,
  onSubmit,
}: CodeInputProps) {
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);
  const revealFocusedInput = useRevealFocusedInput();
  const digits = value.split('');
  const activeIndex = Math.min(value.length, length - 1);

  return (
    <Pressable onPress={() => inputRef.current?.focus()} accessible={false} style={styles.wrapper}>
      <View style={styles.row} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {Array.from({ length }, (_, index) => {
          const active = focused && index === activeIndex;
          return (
            <View
              key={index}
              style={[
                styles.box,
                {
                  borderWidth: active || hasError ? 2 : 1.5,
                  borderColor: hasError ? colors.warning : active ? colors.primary : colors.border,
                },
              ]}
            >
              <AppText style={styles.digit}>{digits[index] ?? ''}</AppText>
            </View>
          );
        })}
      </View>
      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={(text) => onChange(text.replace(/\D/g, '').slice(0, length))}
        maxLength={length}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        autoFocus={autoFocus}
        editable={editable}
        caretHidden
        contextMenuHidden={false}
        onFocus={() => {
          setFocused(true);
          revealFocusedInput();
        }}
        onBlur={() => setFocused(false)}
        onSubmitEditing={onSubmit}
        accessibilityLabel={accessibilityLabel}
        accessibilityValue={{ text: value.split('').join(' ') }}
        style={styles.hiddenInput}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: { position: 'relative' },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm },
  box: {
    flex: 1,
    maxWidth: 52,
    height: 58,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  digit: { fontFamily: fontFamily.extraBold, fontSize: 24, lineHeight: 30, color: colors.text },
  // Covers the boxes so a tap or a long press (paste) reaches the input; text drawn by the boxes only.
  hiddenInput: {
    ...StyleSheet.absoluteFill,
    color: colors.transparent,
    backgroundColor: colors.transparent,
    fontSize: 1,
  },
});
