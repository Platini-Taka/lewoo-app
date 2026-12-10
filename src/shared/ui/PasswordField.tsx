import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Field, type FieldProps } from './Field';
import { IconButton } from './IconButton';

export type PasswordFieldProps = Omit<FieldProps, 'secureTextEntry' | 'trailing' | 'keyboardType' | 'autoCapitalize'>;

/** Password input with a show / hide button. */
export function PasswordField(props: PasswordFieldProps) {
  const { t } = useTranslation();
  const [visible, setVisible] = useState(false);
  return (
    <Field
      placeholder="••••••••"
      autoCapitalize="none"
      {...props}
      secureTextEntry={!visible}
      trailing={
        <IconButton
          icon={visible ? 'eye-off-outline' : 'eye-outline'}
          accessibilityLabel={visible ? t('common.hidePassword') : t('common.showPassword')}
          onPress={() => setVisible((value) => !value)}
          iconColor="textSecondary"
        />
      }
    />
  );
}
