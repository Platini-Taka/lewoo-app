import { router } from 'expo-router';

import { EmergencyContactsView } from '@/features/contacts';

export default function ContactsScreen() {
  return (
    <EmergencyContactsView
      onAddContact={() => router.push('/watch/new-contact')}
      onAddWatch={() => router.push('/watch/my-watches')}
    />
  );
}
