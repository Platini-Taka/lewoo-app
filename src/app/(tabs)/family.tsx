import { router } from 'expo-router';

import { FamilyView } from '@/features/access';

export default function FamilyScreen() {
  return <FamilyView onInvite={() => router.push('/settings/invite')} onAddContact={() => router.push('/watch/new-contact')} />;
}
