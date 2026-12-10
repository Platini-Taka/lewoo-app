import { router } from 'expo-router';

import { InviteMemberView } from '@/features/access';

export default function InviteScreen() {
  const back = () => (router.canGoBack() ? router.back() : router.replace('/settings/access'));
  return <InviteMemberView onBack={back} onSent={back} />;
}
