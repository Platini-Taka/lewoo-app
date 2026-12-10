import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { colors, radius, shadows, spacing } from '@/shared/theme';

import { AppText } from './AppText';
import { Button } from './Button';
import { Field } from './Field';

export interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  /** "danger" for destructive actions (red outline). */
  tone?: 'primary' | 'danger';
  loading?: boolean;
  /** Irreversible action: the user must type this word (e.g. "SUPPRIMER") before confirming. */
  typeToConfirm?: { word: string; label: string };
  onConfirm: () => void;
  onCancel: () => void;
}

/** Asks before a destructive or paid action (SMS, call, deletion). */
export function ConfirmDialog(props: ConfirmDialogProps) {
  return (
    <Modal visible={props.visible} transparent animationType="none" onRequestClose={props.onCancel} statusBarTranslucent>
      {/* Mounted only while visible: the typed word starts empty each time. */}
      {props.visible ? <DialogContent {...props} /> : null}
    </Modal>
  );
}

function DialogContent({
  title,
  message,
  confirmLabel,
  cancelLabel,
  tone = 'primary',
  loading = false,
  typeToConfirm,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const [typed, setTyped] = useState('');
  const confirmed = !typeToConfirm || typed.trim().toLocaleUpperCase() === typeToConfirm.word;

  return (
    <View style={styles.backdrop}>
      <Pressable style={StyleSheet.absoluteFill} onPress={onCancel} accessibilityRole="button" accessibilityLabel={cancelLabel} />
      <View style={[styles.card, shadows.md]} accessibilityViewIsModal accessibilityRole="alert">
        <AppText variant="subtitle" accessibilityRole="header">
          {title}
        </AppText>
        <AppText color="textSecondary">{message}</AppText>
        {typeToConfirm ? (
          <Field
            label={typeToConfirm.label}
            placeholder={typeToConfirm.word}
            value={typed}
            onChangeText={setTyped}
            autoCapitalize="characters"
            returnKeyType="done"
          />
        ) : null}
        <View style={styles.actions}>
          <Button label={confirmLabel} variant={tone} onPress={onConfirm} loading={loading} disabled={!confirmed} />
          <Button label={cancelLabel} variant="secondary" onPress={onCancel} disabled={loading} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'center', padding: spacing.xxl, backgroundColor: colors.overlay },
  card: { gap: spacing.md, padding: spacing.xl, borderRadius: radius.lg, backgroundColor: colors.surface },
  actions: { gap: spacing.sm, marginTop: spacing.sm },
});
