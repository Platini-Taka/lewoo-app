import { Switch } from 'react-native';

import { colors } from '@/shared/theme';

export interface ToggleProps {
  value: boolean;
  onValueChange?: (value: boolean) => void;
  /** Required: the switch is usually next to a text that is not its label. */
  accessibilityLabel: string;
  accessibilityHint?: string;
  disabled?: boolean;
}

/** On/off switch. Native control on each platform, coloured with the theme. */
export function Toggle({ value, onValueChange, accessibilityLabel, accessibilityHint, disabled = false }: ToggleProps) {
  return (
    <Switch
      value={value}
      onValueChange={onValueChange}
      disabled={disabled}
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ checked: value, disabled }}
      trackColor={{ false: colors.switchTrackOff, true: colors.primary }}
      thumbColor={colors.surface}
      ios_backgroundColor={colors.switchTrackOff}
    />
  );
}
