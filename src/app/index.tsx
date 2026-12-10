import { Redirect } from 'expo-router';

// Temporary: opens the component catalog until the tabs exist (step 3).
export default function Index() {
  return <Redirect href="/catalog" />;
}
