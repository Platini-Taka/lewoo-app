import { router } from 'expo-router';

import { ConversationView } from '@/features/chat';

export default function MessagesScreen() {
  const call = (watchId: string) => router.push({ pathname: '/call', params: { watchId } });
  return <ConversationView onCall={call} onVideoCall={call} onAddWatch={() => router.push('/prepare-watch')} />;
}
