import type { ComponentRef, ReactNode, Ref } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { colors, fontFamily, spacing, textVariants, usePlatformTokens } from '@/shared/theme';

import { AppText } from './AppText';
import { useRevealFocusedInput } from './FormScreen';
import { Icon } from './Icon';

export interface FieldProps
  extends Pick<
    TextInputProps,
    | 'value'
    | 'onChangeText'
    | 'onBlur'
    | 'placeholder'
    | 'secureTextEntry'
    | 'keyboardType'
    | 'autoComplete'
    | 'textContentType'
    | 'autoCapitalize'
    | 'maxLength'
    | 'editable'
    | 'returnKeyType'
    | 'onSubmitEditing'
    | 'autoFocus'
  > {
  label: string;
  /** Fixed text before the input, e.g. "+237". */
  prefix?: string;
  /** Help text under the field. Hidden when an error is shown. */
  helper?: string;
  /** Validation message. Shown in orange: red is reserved for SOS. */
  error?: string;
  /** Element at the end of the box, e.g. the show / hide password button. */
  trailing?: ReactNode;
  ref?: Ref<ComponentRef<typeof TextInput>>;
}

export function Field({ label, prefix, helper, error, trailing, ref, editable = true, ...inputProps }: FieldProps) {
  const tokens = usePlatformTokens();
  const revealFocusedInput = useRevealFocusedInput();
  const hasError = Boolean(error);
  const message = error ?? helper;

  return (
    <View style={styles.wrapper}>
      <AppText variant="label" color="textStrong" accessibilityElementsHidden importantForAccessibility="no">
        {label}
      </AppText>
      <View
        style={[
          styles.box,
          {
            borderRadius: tokens.field.radius,
            borderWidth: hasError ? 2 : tokens.field.borderWidth,
            borderColor: hasError ? colors.warning : tokens.field.borderColor,
            backgroundColor: tokens.field.background,
            opacity: editable ? 1 : 0.6,
          },
        ]}
      >
        {prefix ? (
          <View style={styles.prefix} accessibilityElementsHidden importantForAccessibility="no">
            <AppText variant="bodyStrong" color="textStrong">
              {prefix}
            </AppText>
          </View>
        ) : null}
        <TextInput
          ref={ref}
          editable={editable}
          style={styles.input}
          placeholderTextColor={colors.textMuted}
          selectionColor={colors.primary}
          cursorColor={colors.primary}
          accessibilityLabel={prefix ? `${label}, ${prefix}` : label}
          accessibilityHint={message}
          accessibilityState={{ disabled: !editable }}
          maxFontSizeMultiplier={1.6}
          onFocus={revealFocusedInput}
          {...inputProps}
        />
        {trailing}
      </View>
      {message ? (
        <View style={styles.message} accessibilityLiveRegion={hasError ? 'polite' : 'none'}>
          {hasError ? <Icon name="alert-circle-outline" size={16} color="warning" /> : null}
          <AppText variant="small" color={hasError ? 'warning' : 'textSecondary'} style={styles.messageText}>
            {message}
          </AppText>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 6,
  },
  box: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    gap: 10,
  },
  prefix: {
    paddingRight: 10,
    borderRightWidth: 1,
    borderRightColor: colors.border,
  },
  input: {
    ...textVariants.input,
    flex: 1,
    minWidth: 0,
    minHeight: 48,
    paddingVertical: spacing.sm,
    color: colors.text,
    fontFamily: fontFamily.medium,
  },
  message: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xs,
  },
  messageText: {
    flex: 1,
  },
});
